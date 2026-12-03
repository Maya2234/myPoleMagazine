/* store.js — Supabase version.
 *
 * Same exported names as the localStorage version so app.js barely changes,
 * but anything that talks to the database is now async (await it).
 * Privacy and admin rules are enforced by the Row Level Security policies in
 * Supabase, not here. This file only asks for data and reports errors.
 */
import { supabase } from './supabase.js';

/* Where a move has got to. Three answers, and every move has one of them - the first is what a move
 * nobody has said anything about reads as, which is why it says what it is rather than "Goal": a move
 * you logged is not a goal until you put it on your goals, and calling it one made the other two look
 * like progress on something you had never set out to do.
 *
 * The stored values are unchanged ('goal' is what the column has always held for a fresh move, and
 * rows in the database carry it), so this is a change of wording, not a migration. */
export const STATUSES = [
  { value: 'goal', label: 'Not started' },
  { value: 'progress', label: 'In progress' },
  { value: 'achieved', label: 'Achieved' },
  { value: 'review', label: 'Needs review' },
];

/* ---------- small caches so a few functions can stay synchronous ---------- */

let me = null;                     // the logged-in user's profile
let pending = 0;                   // admin's pending-suggestion count (for the nav pill)
let myEmailAddress = '';           // the address on the session; profiles do not carry one
const profiles = new Map();        // id -> public user, filled whenever we load profiles
const usernames = new Map();       // id -> username
const usage = new Map();           // dictionary entry id -> Set of dancer ids who logged it

/* ---------- helpers ---------- */

const now = () => new Date().toISOString();
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
const byUsername = (a, b) => a.username.localeCompare(b.username, undefined, { sensitivity: 'base' });
const sameText = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');   // so "_" and "%" in a name aren't wildcards

/* A filename only has to be unique, not unguessable - the storage policies read ownership off the
 * user-id folder - so this falls back on an insecure origin. crypto.randomUUID is defined only in a
 * secure context, which means uploading over http://<lan-ip>:8000 - the phone test the README
 * describes - would otherwise fail with "crypto.randomUUID is not a function". */
const uuid = () => (typeof crypto.randomUUID === 'function'
  ? crypto.randomUUID()
  : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

/* Supabase returns { data, error }. Throw the error, hand back the data. */
function must({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

function requireUser() {
  if (!me) throw new Error('Please log in first.');
  return me;
}

/* Trim, drop blanks and case-insensitive duplicates, keep order. */
function cleanList(list = []) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const text = String(item).trim().slice(0, 80);
    const key = text.toLowerCase();
    if (text && !seen.has(key)) {
      seen.add(key);
      out.push(text);
    }
  }
  return out;
}

/* ---------- row -> app shape (database snake_case to the camelCase app.js uses) ---------- */

/* Where a dancer trains is a list (studiosOf) rather than a field here, because a dancer may train
 * in several places - see supabase/home-studios.sql. homeStudioId is the old single column, kept only
 * so that the screens keep working until that file has been run: once it has, the backfill in it has
 * copied this value into the list and this field stops being read. */
const toUser = (r) => ({
  id: r.id, username: r.username, isPrivate: r.is_private, isAdmin: r.is_admin,
  homeStudioId: r.home_studio_id ?? null,   // the pre-list column, only while profile_studios is missing
  avatar: r.avatar ?? null,             // one of AVATARS, or null for the letter avatar
  polingSince: r.poling_since ?? null,  // the year they started pole, or null
  city: r.city ?? null,                 // where they dance, if they said
  instagram: r.instagram ?? null,       // the handle only, never a URL (see readInstagram)
});

const toStudio = (r) => ({
  id: r.id, name: r.name, city: r.city ?? null, instagram: r.instagram ?? null,
  createdBy: r.created_by ?? null, createdAt: r.created_at,
});

function remember(row) {
  const user = toUser(row);
  profiles.set(user.id, user);
  usernames.set(user.id, user.username);
  return user;
}

/* `order` is where a move sits inside each collection it belongs to, keyed by collection id, and it
 * is empty until supabase/goal-order.sql has been run. It is a Map rather than an object because the
 * keys are uuids, which are fine as either - a Map just cannot be confused with a field on the move. */
const toMove = (r) => {
  const links = r.move_categories ?? [];
  return {
    id: r.id, userId: r.user_id, name: r.name, status: r.status, difficulty: r.difficulty,
    entries: r.entries ?? [], exits: r.exits ?? [], combos: r.combos ?? [], notes: r.notes ?? '',
    dictEntryId: r.dictionary_entry_id, achievedAt: r.achieved_at, updatedAt: r.updated_at,
    categoryIds: links.map((c) => c.category_id),
    order: new Map(links.filter((c) => Number.isFinite(c.position)).map((c) => [c.category_id, c.position])),
  };
};
const MOVE_SELECT = '*, move_categories(category_id)';
/* The same, plus the place each link has in its collection. Asked for only after that column is known
 * to exist, because PostgREST fails the whole select over one unknown column - which would empty the
 * Moves page rather than just losing an order nobody has set yet. */
const MOVE_SELECT_ORDERED = '*, move_categories(category_id, position)';
let goalOrderReady = true;     // false once move_categories.position turns out to be missing
const isMissingPosition = (err) => /position/i.test(err?.message ?? '');
const GOAL_ORDER_HINT = 'Saving a new order needs supabase/goal-order.sql run once in the Supabase SQL editor. The order you had is unchanged.';

/* `isShared` is the whole marker for a collection somebody else may be invited into: the owner
 * opens it, names a dancer, and that dancer's answer writes the membership row (the function in
 * supabase/shared-collections.sql, not the client). A project that has not run that file has no
 * column, which reads as false - and one that still has the retired `share_code` column reads a
 * collection with a code as shared, so a class joined the old way is not emptied by this change. */
const toCategory = (r) => ({
  id: r.id, userId: r.user_id, name: r.name, isDefault: r.is_default ?? false,
  isShared: r.is_shared ?? (r.share_code != null),
});
const toEntry = (r) => ({
  id: r.id, name: r.name, status: r.status, submittedBy: r.submitted_by, createdAt: r.created_at,
});

/* ---------- startup & session ---------- */

async function loadMe() {
  const { data: { session } } = await supabase.auth.getSession();
  me = null;
  myEmailAddress = '';
  if (session) {
    const row = must(await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle());
    /* Without a row the whole app has nothing to show, so say why instead of bouncing straight
     * back to the login screen as if the password had been wrong. */
    if (!row) {
      throw new Error(`Signed in as ${session.user.email ?? 'this account'}, but there is no row for it in the profiles table. The database trigger that creates a profile on signup is missing or did not run.`);
    }
    me = remember(row);
    myEmailAddress = session.user.email ?? '';   // for the support form, so it need not be retyped
  }
  await refreshPendingCount();
  await refreshFollowing();     // who I follow, so the views can ask synchronously
  await refreshStudios();       // the studio directory, so the dropdowns can be drawn synchronously
  await refreshHomeStudios();   // which studios everyone lists, in their order
  await refreshInstagram();     // whether a profile can carry a handle
  await refreshAliases();       // and every nickname the dictionary can be searched by
}

/* Call once before the first route() in app.js: `await store.init()`. */
export const init = loadMe;

export const currentUser = () => me;

/* The signed-in address, or '' when nobody is logged in. The profile row has no email column, so
 * this comes from the session rather than from `me`. */
export const myEmail = () => myEmailAddress;

/* A confirmation link comes back to the app with either a session in the URL fragment, which
 * the Supabase client picks up on its own, or a ?code= that has to be exchanged, plus an
 * error_description when the link has expired or was already used. Returns `{ error }` so the
 * screen can say what went wrong instead of leaving the visitor staring at nothing. */
export async function completeEmailLink() {
  const url = new URL(location.href);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  const described = url.searchParams.get('error_description') ?? hash.get('error_description');
  if (described) return { error: described.replace(/\+/g, ' ') };

  const code = url.searchParams.get('code');
  if (!code) return {};
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error ? { error: error.message } : {};
}

/* Two queues, one number: a new trick waiting to be approved and a suggested name change waiting to
 * be decided are both things an admin has to look at, so the pill on the Review link counts both.
 * It counts what an admin can actually decide in the queue, which is pending tricks only: the second
 * list - suggested name changes - was taken off the Review screen when nicknames (supabase/aliases.sql)
 * replaced it, so counting rows nobody can see would put a number in the navigation that no screen
 * accounts for. The store functions for that queue stay where they are, unused - see suggestLine in
 * the git history if you ever want the list back. */
export async function refreshPendingCount() {
  if (!me?.isAdmin) { pending = 0; return 0; }
  const { count, error } = await supabase
    .from('dictionary_entries').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  if (!error) pending = count ?? 0;
  return pending;
}
export const pendingCount = () => pending;

/* ---------- accounts ---------- */

const EMAIL_TAKEN = 'That email already has an account. Log in instead, or register with a different email.';
const USERNAME_TAKEN = 'That username is taken. Try another one.';

/* Asks the database whether an email or a username is already in use, so the form can say so
 * before it tries to sign up. The function is optional: it exists only if you ran
 * supabase/signup-availability.sql. When it is missing the app carries on and works out the same
 * two cases from the signup response instead. */
async function signupAvailability(email, username) {
  const { data, error } = await supabase.rpc('signup_availability', { p_email: email, p_username: username });
  if (error || !data?.[0]) return { checked: false };
  return { checked: true, emailTaken: !!data[0].email_taken, usernameTaken: !!data[0].username_taken };
}

/* Supabase logs in with email, so register takes email + username + password. */
export async function register(email, username, password) {
  const name = String(username ?? '').trim();
  const address = String(email ?? '').trim();
  if (!/^[\w.-]{3,24}$/.test(name)) {
    throw new Error('Username must be 3–24 characters: letters, numbers, dots, dashes or underscores.');
  }
  if (String(password ?? '').length < 6) throw new Error('Password must be at least 6 characters.');

  /* Supabase answers a duplicate email with a fake successful signup when email confirmation is
   * on, so ask directly first when the database can answer. */
  const availability = await signupAvailability(address, name);
  if (availability.checked) {
    if (availability.emailTaken) throw new Error(EMAIL_TAKEN);
    if (availability.usernameTaken) throw new Error(USERNAME_TAKEN);
  }

  const { data, error } = await supabase.auth.signUp({
    email: address,
    password,
    options: {
      data: { username: name },   // the database trigger copies this into profiles
      /* Send the confirmation link back to whichever origin the app is running on, so localhost
       * and a deployed copy both work. That origin still has to be listed in the Supabase project
       * (Authentication -> URL Configuration) or Supabase ignores it and uses the Site URL. */
      emailRedirectTo: location.origin + location.pathname,
    },
  });
  if (error) {
    if (error.code === 'user_already_exists' || /already (been )?registered/i.test(error.message)) {
      throw new Error(EMAIL_TAKEN);
    }
    // A duplicate username makes the profile trigger fail, which surfaces as a generic database error.
    throw new Error(/database error/i.test(error.message) ? USERNAME_TAKEN : error.message);
  }

  /* With confirmation on and the address already registered, Supabase returns a user with no
   * identities and no error, so nothing was created and no mail was sent. Only treat an empty
   * array as proof - the field is absent in some configurations and guessing would block real
   * signups. */
  if (Array.isArray(data.user?.identities) && data.user.identities.length === 0) {
    throw new Error(EMAIL_TAKEN);
  }

  /* With "Confirm email" on in Supabase there is no session until the link is clicked. That is a
   * normal outcome of a good registration, so report it rather than throwing. */
  if (!data.session) return { needsConfirmation: true };
  await loadMe();
  return { needsConfirmation: false };
}

export async function login(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email: String(email ?? '').trim(), password });
  if (error) throw new Error(error.message);
  await loadMe();
}

/* ---------- passwords ---------- */

/* A forgotten password. Supabase owns the token and sends the email, so there is nothing to add to
 * this project's database for it: what has to be true is that the app's address is in the project's
 * redirect allow list (Supabase -> Authentication -> URL Configuration).
 *
 * The address is never confirmed either way. "No account with that email" would turn this screen into
 * a way of testing whether an address is registered here, so the screen says "if that address has an
 * account" whatever the API answered.
 *
 * The link comes back as '?reset=1'. A query parameter rather than a '#/reset' route on purpose: a
 * recovery link arrives with a payload of its own in the hash, and two hashes do not live in one URL. */
export async function requestPasswordReset(email) {
  const address = String(email ?? '').trim();
  if (!address) throw new Error('Enter the email address you registered with.');
  const { error } = await supabase.auth.resetPasswordForEmail(address, {
    redirectTo: `${location.origin}${location.pathname}?reset=1`,
  });
  if (error) {
    throw new Error(/rate|too many|seconds/i.test(error.message)
      ? 'That is a lot of reset emails in a short time. Wait a minute and try again.'
      : error.message);
  }
}

/* Sets a new password for the dancer this session belongs to - right after a reset link, that is the
 * dancer the link was sent to. The same call is what a change-password screen would use. */
export async function updatePassword(password) {
  const value = String(password ?? '');
  if (value.length < 6) throw new Error('Password must be at least 6 characters.');
  const { error } = await supabase.auth.updateUser({ password: value });
  if (error) {
    throw new Error(/should be different|must be different/i.test(error.message)
      ? 'That is the password this account already has. Pick a different one.'
      : error.message);
  }
}

/* True once a recovery link has been used in this page, so the app can land on the reset screen even
 * if the URL has been tidied up by then. The listener is registered in app.js before the first route
 * runs, because the client can fire this while the page is still starting. */
let recoveryPending = false;
export const isRecoveryPending = () => recoveryPending;
export function watchForPasswordRecovery(onRecovery) {
  supabase.auth.onAuthStateChange((event) => {
    if (event !== 'PASSWORD_RECOVERY') return;
    recoveryPending = true;
    onRecovery();
  });
}

export async function logout() {
  me = null;            // clear first so a route() that runs right away already sees "logged out"
  pending = 0;
  following = new Set();
  levelVotes.clear();   // my level for a trick is mine, so it does not outlive the session
  myEmailAddress = '';
  recoveryPending = false;
  await supabase.auth.signOut();
}

export async function setPrivacy(isPrivate) {
  requireUser();
  must(await supabase.from('profiles').update({ is_private: !!isPrivate }).eq('id', me.id));
  me = { ...me, isPrivate: !!isPrivate };
  profiles.set(me.id, me);
}

/* ---------- my profile: avatar and Poler since ---------- */

/* The one place that knows about avatar artwork: on the left an id, which is what a profile row
 * stores in profiles.avatar, and on the right the file in icons/avatars/ that draws it. The key is
 * just a label - it never has to match the file name, so an id can point at a .jpg, a .png or an
 * .svg. Swap a file, or add a line plus its file, and the picker on the Account screen offers it;
 * nothing else in the app cares about the extension. The order here is the order of the picker. */
export const AVATAR_FILES = {
  'pleaser-black': 'pleaser-black.jpg',
  'pleaser-blue': 'pleaser-blue.jpg',
  'pleaser-boot': 'pleaser-boot.jpg',
  'pleaser-orange': 'pleaser-orange.jpg',
  'pleaser-pink': 'pleaser-pink.jpg',
};

/* The ids on offer. Derived, so the list and the files can never drift apart. */
export const AVATARS = Object.keys(AVATAR_FILES);

/* An uploaded photo lives in its own public bucket, and profiles.avatar stores the path with this
 * prefix rather than a URL. Keeping the two forms in one column is why an upload needed no profile
 * column or grant of its own; a preset key never contains a slash. */
const AVATAR_BUCKET = 'avatars';
const USER_AVATAR = 'user:';
const AVATAR_HINT = 'Profile photo uploads are not switched on for this project yet: run supabase/custom-avatars.sql in the Supabase SQL editor, then reload.';
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

/* The address of a stored avatar id, or null when this build no longer ships that one - a preset
 * that was removed, a custom file that is gone, or a row someone edited by hand. Callers fall back
 * to the letter avatar. */
export const avatarSrc = (key) => {
  if (!key) return null;
  if (key.startsWith(USER_AVATAR)) {
    return supabase.storage.from(AVATAR_BUCKET)
      .getPublicUrl(key.slice(USER_AVATAR.length)).data.publicUrl;
  }
  return AVATAR_FILES[key] ? `icons/avatars/${AVATAR_FILES[key]}` : null;
};

/* True for the ids that name an uploaded file rather than a built-in picture. */
export const isUploadedAvatar = (key) => typeof key === 'string' && key.startsWith(USER_AVATAR);

const SOCIAL_HINT = 'Avatars, Poler since and following are not switched on for this project yet: run supabase/social.sql in the Supabase SQL editor, then reload.';

/* "column profiles.avatar does not exist" is not a sentence a dancer needs, so translate it. */
const explainSocial = (message) =>
  (/does not exist|schema cache/i.test(message) ? SOCIAL_HINT : message);

/* A profile write can be missing either file: supabase/social.sql adds avatar and poling_since,
 * supabase/studios.sql adds city and home_studio_id. The two messages are different problems and
 * deserve different answers, so they are told apart here. */
const STUDIOS_HINT = 'Studios and cities are not switched on for this project yet: run supabase/studios.sql in the Supabase SQL editor, then reload.';
const HOME_STUDIOS_HINT = 'Listing more than one studio is not switched on for this project yet: run supabase/home-studios.sql in the Supabase SQL editor, then reload.';
const STUDIO_INSTAGRAM_HINT = 'Studio Instagram handles are not switched on for this project yet: run supabase/studio-instagram.sql in the Supabase SQL editor, then reload.';
const INSTAGRAM_HINT = 'Instagram is not switched on for this project yet: run supabase/instagram.sql in the Supabase SQL editor, then reload.';
const PROFILE_GRANT_HINT = 'This profile cannot be saved from the app: run supabase/studios.sql and supabase/instagram.sql, which grant update on the columns the app writes. supabase/admins.sql narrows that list, so every file that names a column has to be run.';

const explainProfile = (message) => {
  if (/permission denied for table "?profiles"?/i.test(message)) return PROFILE_GRANT_HINT;
  /* Before the city/studio test: PostgREST reports a missing column by naming it, and a profile with
   * no instagram column is instagram.sql not run rather than anything to do with where they train. */
  if (/instagram/i.test(message)) return INSTAGRAM_HINT;
  if (/city|home_studio|studios/i.test(message)) return STUDIOS_HINT;
  return explainSocial(message);
};

/* Changes the public handle. Logging in uses the email address, so nothing about the session
 * changes here - only the name other members see. */
export async function renameMe(username) {
  const user = requireUser();
  const name = String(username ?? '').trim();
  if (!/^[\w.-]{3,24}$/.test(name)) {
    throw new Error('Username must be 3-24 characters: letters, numbers, dots, dashes or underscores.');
  }
  if (name === user.username) return me;

  /* Asking for the row back means a policy that silently matches nothing is caught here rather
   * than looking like a success. */
  const { data, error } = await supabase.from('profiles')
    .update({ username: name }).eq('id', user.id).select().maybeSingle();
  if (error) {
    if (error.code === '23505' || /duplicate key|unique/i.test(error.message)) throw new Error(USERNAME_TAKEN);
    throw new Error(error.message);
  }
  if (!data) throw new Error('Your profile could not be updated. Check that the policies on profiles allow you to update your own row.');

  me = { ...me, username: name };
  profiles.set(me.id, me);
  usernames.set(me.id, name);
  return me;
}

/* ---------- Instagram ---------- */

/* A handle, not a URL. Everything a dancer might paste - "@studio54", "instagram.com/studio54",
 * "https://www.instagram.com/studio54/?hl=en", "studio54/" - is reduced to the one part Instagram
 * itself treats as the account name, because the app builds the address from it (instagramUrl) and
 * a stored URL would be a second copy of the same fact that can disagree with the first.
 *
 * Returns null for "nothing said", which is a real answer: clearing the box takes the handle off.
 * Anything else that is not a handle throws here rather than at the database, so the dancer is told
 * what is wrong with the words rather than what is wrong with a column. */
const INSTAGRAM_RE = /^[A-Za-z0-9._]{1,30}$/;
export function readInstagram(value) {
  const handle = String(value ?? '').trim()
    /* The scheme and the www. are both optional, because a pasted address may carry either, both or
     * neither - "instagram.com/studio54" is what you get from typing it out by hand. */
    .replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')
    .replace(/^@+/, '');
  if (!handle) return null;
  if (!INSTAGRAM_RE.test(handle)) {
    throw new Error('That does not look like an Instagram handle: use the part after the @, up to 30 letters, numbers, dots or underscores.');
  }
  return handle;
}

export const instagramUrl = (handle) => (handle ? `https://instagram.com/${handle}` : '');

/* Saves the avatar, the year they started pole, where they train and their Instagram handle. Pass
 * only what changed; pass null to clear.
 *
 * Where they train arrives as a whole ordered list (homeStudioIds) rather than as one column, because
 * a dancer may list several studios now - see supabase/home-studios.sql. It is written after the
 * profile row itself, so a name that is already taken cannot leave the studio list half changed. */
export async function saveProfile({ avatar, polingSince, homeStudioIds, city, instagram } = {}) {
  const user = requireUser();
  const patch = {};
  const studios = homeStudioIds === undefined ? null : [...new Set(homeStudioIds.filter(Boolean))];

  if (avatar !== undefined) {
    const custom = typeof avatar === 'string' && avatar.startsWith(USER_AVATAR);
    if (avatar !== null && !AVATARS.includes(avatar) && !custom) {
      throw new Error('That is not one of the built-in avatars.');
    }
    if (custom && !avatar.slice(USER_AVATAR.length).startsWith(`${user.id}/`)) {
      throw new Error('That photo does not belong to this account.');
    }
    patch.avatar = avatar;
  }

  if (polingSince !== undefined) {
    if (polingSince === null || polingSince === '') {
      patch.poling_since = null;
    } else {
      const year = Number.parseInt(polingSince, 10);
      const thisYear = new Date().getFullYear();
      if (!Number.isInteger(year) || year < 1900 || year > thisYear) {
        throw new Error(`Enter a year between 1900 and ${thisYear}, or leave it empty.`);
      }
      patch.poling_since = year;
    }
  }

  /* Both are optional, and clearing one is a real answer: the empty string means "remove it",
   * which is why this checks the value rather than trusting it to be truthy. */
  if (city !== undefined) {
    patch.city = String(city ?? '').trim().slice(0, 80) || null;
  }

  if (instagram !== undefined) {
    patch.instagram = readInstagram(instagram);
  }

  /* A save that only reordered the studios has nothing in `patch` and is still a real save. */
  /* With no table to hold a list, the top of it goes in the one column that exists: the rest is
   * dropped rather than pretended, which is what the line under the list says. */
  const legacyStudio = studios && !homeStudiosReady ? (studios[0] ?? null) : undefined;
  if (legacyStudio !== undefined) patch.home_studio_id = legacyStudio;
  if (!Object.keys(patch).length && !studios) return me;
  if (Object.keys(patch).length) {
    try {
      must(await supabase.from('profiles').update(patch).eq('id', user.id));
    } catch (err) {
      throw new Error(explainProfile(err.message));
    }
  }
  if (studios && homeStudiosReady) await replaceHomeStudios(user.id, studios);

  /* An upload replaced by a preset leaves its object behind unless it is taken out here. A missing
   * file is not worth failing a save that already succeeded. */
  if (patch.avatar !== undefined && me.avatar?.startsWith(USER_AVATAR) && me.avatar !== patch.avatar) {
    await supabase.storage.from(AVATAR_BUCKET)
      .remove([me.avatar.slice(USER_AVATAR.length)]).catch(() => {});
  }

  me = {
    ...me,
    ...(patch.avatar !== undefined ? { avatar: patch.avatar } : {}),
    ...(patch.poling_since !== undefined ? { polingSince: patch.poling_since } : {}),
    ...(patch.city !== undefined ? { city: patch.city } : {}),
    ...(patch.instagram !== undefined ? { instagram: patch.instagram } : {}),
    ...(legacyStudio !== undefined ? { homeStudioId: legacyStudio } : {}),
  };
  profiles.set(me.id, me);
  return me;
}

/* Uploads a profile photo and makes it the avatar. The old file is removed after the row has been
 * written, so a failed save cannot leave the dancer with no picture at all. */
export async function uploadAvatar(file) {
  const user = requireUser();
  if (!file) throw new Error('Pick a photo first.');
  if (!file.type.startsWith('image/')) throw new Error('A profile photo has to be an image.');
  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error(`That photo is ${(file.size / 1048576).toFixed(1)} MB. Keep it under ${Math.round(MAX_AVATAR_BYTES / 1048576)} MB.`);
  }

  const ext = (file.name.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const path = `${user.id}/${uuid()}.${ext}`;
  const previous = me.avatar;

  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, { upsert: false });
  if (error) {
    throw new Error(/bucket/i.test(error.message) ? AVATAR_HINT : error.message);
  }

  const avatar = `${USER_AVATAR}${path}`;
  try {
    must(await supabase.from('profiles').update({ avatar }).eq('id', user.id));
  } catch (err) {
    await supabase.storage.from(AVATAR_BUCKET).remove([path]);
    throw new Error(explainProfile(err.message));
  }

  me = { ...me, avatar };
  profiles.set(me.id, me);

  if (previous?.startsWith(USER_AVATAR)) {
    try { await supabase.storage.from(AVATAR_BUCKET).remove([previous.slice(USER_AVATAR.length)]); }
    catch { /* the new photo is saved; a stale old file is not worth failing over */ }
  }
  return avatar;
}

/* Deletes this account and everything in it. The database work lives in
 * supabase/delete-account.sql, because a browser can never remove a row from auth.users.
 *
 * The uploaded files have to go through the Storage API first (deleting their rows leaves the
 * objects behind), and that needs the session, so it happens before the account is removed. */
export async function deleteAccount() {
  const user = requireUser();

  /* Every folder this account can own. A bucket that has not been set up simply answers empty. */
  for (const bucket of [BUCKET, AVATAR_BUCKET, JOURNAL_BUCKET]) {
    const { data: files } = await supabase.storage.from(bucket).list(user.id, { limit: 1000 });
    if (files?.length) {
      await supabase.storage.from(bucket).remove(files.map((f) => `${user.id}/${f.name}`));
    }
  }

  const { error } = await supabase.rpc('delete_my_account');
  if (error) {
    throw /could not find the function|does not exist/i.test(error.message)
      ? new Error('Deleting an account is not switched on for this project yet: run supabase/delete-account.sql in the Supabase SQL editor.')
      : new Error(error.message);
  }

  me = null;        // the session is worthless now, so drop it before anything re-renders
  pending = 0;
  myEmailAddress = '';
  levelVotes.clear();
  await supabase.auth.signOut();
}

/* Dancers whose username matches what has been typed, for the + beside Dancers and the new-collection
 * sheet. Two letters is the shortest useful search, and eight rows is enough to find a name without
 * turning the field into a directory. The caller marks the ones already in the collection or already
 * invited, so the search answers "who is there?" rather than hiding them. */
export async function searchDancers(query) {
  requireUser();
  const q = String(query ?? '').trim().replace(/^@+/, '');
  if (q.length < 2) return [];
  const rows = must(await supabase.from('profiles').select('*')
    .neq('id', me.id)
    .ilike('username', `%${escapeLike(q)}%`)
    .order('username')
    .limit(8));
  return rows.map(remember);
}

/* Everyone except me, for Members. */
export async function listOtherUsers() {
  requireUser();
  const rows = must(await supabase.from('profiles').select('*')
    .neq('id', me.id).order('username'));
  return rows.map(remember);
}

export async function userById(id) {
  const row = must(await supabase.from('profiles').select('*').eq('id', id).maybeSingle());
  return row ? remember(row) : null;
}

/* Synchronous, reads the cache. Only reliable after userById/listOtherUsers has loaded that user.
 * (The database already hides private data; this is just for choosing which screen to show.) */
export const usernameOf = (id) => usernames.get(id) ?? 'unknown';
export function canView(ownerId) {
  if (me?.id === ownerId) return true;
  const owner = profiles.get(ownerId);
  return !!owner && !owner.isPrivate;
}

/* ---------- moves ---------- */

/* Newest edit first, and with the place each goal has in its collection when that is known. One retry
 * without the order is what keeps the list readable before goal-order.sql has been run - and what
 * stops every later call from asking for a column that is not there. */
async function moveRows(userId) {
  if (goalOrderReady) {
    const { data, error } = await supabase.from('moves').select(MOVE_SELECT_ORDERED)
      .eq('user_id', userId).order('updated_at', { ascending: false });
    if (!error) return data;
    if (!isMissingPosition(error)) throw new Error(error.message);
    goalOrderReady = false;
  }
  return must(await supabase.from('moves').select(MOVE_SELECT)
    .eq('user_id', userId).order('updated_at', { ascending: false }));
}

export async function listMoves(userId) {
  // RLS returns nothing for another dancer's private account, so no check is needed here.
  return (await moveRows(userId)).map(toMove);
}

export async function getMove(id) {
  const row = must(await supabase.from('moves').select(MOVE_SELECT).eq('id', id).maybeSingle());
  return row ? toMove(row) : null;       // null when it doesn't exist or isn't visible to you
}

export async function summary(userId) {
  const rows = must(await supabase.from('moves').select('status').eq('user_id', userId));
  const count = (s) => rows.filter((r) => r.status === s).length;
  return { total: rows.length, goal: count('goal'), progress: count('progress'), achieved: count('achieved') };
}

const DIFFICULTY_SETUP_HINT = 'A move can only be saved "not rated" once supabase/difficulty-optional.sql has been run in the Supabase SQL editor; until then it is saved as Challenging.';
const isDifficultyNotNull = (error) => Boolean(error)
  && (error.code === '23502' || /null value in column "difficulty"/i.test(String(error.message ?? '')));

/* Create (no id) or update (with id) one of my moves. */
export async function saveMove(input) {
  requireUser();
  const name = String(input.name ?? '').trim().slice(0, 80);
  if (!name) throw new Error('Give the move a name.');
  /* null is "not rated". Anything outside 1-5 is treated as not rated too, never as a made-up level. */
  const rated = Math.round(Number(input.difficulty));
  const row = {
    name,
    difficulty: input.difficulty !== null && input.difficulty !== '' && rated >= 1 && rated <= 5 ? rated : null,
    entries: cleanList(input.entries),
    exits: cleanList(input.exits),
    combos: cleanList(input.combos),
    notes: String(input.notes ?? '').trim().slice(0, 2000),
    dictionary_entry_id: input.dictEntryId || null,
    updated_at: now(),
  };

  /* The app no longer shows a status, but the column is still there and older rows still carry a
   * value, so an edit never writes over one. setStatus() stays the only thing that changes it. */
  if (input.status === undefined) {
    if (!input.id) row.status = 'goal';        // a new row still needs a value
  } else {
    const status = STATUSES.some((s) => s.value === input.status) ? input.status : 'goal';
    // achieved_at is set the first time a move becomes "achieved" and cleared if it moves back.
    let achievedAt = null;
    if (input.id) {
      const old = must(await supabase.from('moves').select('achieved_at').eq('id', input.id).maybeSingle());
      achievedAt = old?.achieved_at ?? null;
    }
    row.status = status;
    row.achieved_at = status === 'achieved' ? (achievedAt ?? now()) : null;
  }

  // user_id is filled in by the column default (auth.uid()), so it can't be spoofed.
  const write = () => (input.id
    ? supabase.from('moves').update(row).eq('id', input.id).select().maybeSingle()
    : supabase.from('moves').insert(row).select().single());
  let result = await write();
  /* Until supabase/difficulty-optional.sql is run, moves.difficulty is NOT NULL and a move with no
   * rating is refused (Postgres 23502). Rather than lose the move, save it the way the app always did:
   * a new move gets the old default of 3, and an edit keeps whatever rating it already had. */
  if (row.difficulty === null && isDifficultyNotNull(result.error)) {
    console.info(DIFFICULTY_SETUP_HINT);
    if (input.id) delete row.difficulty; else row.difficulty = 3;
    result = await write();
  }
  const saved = must(result);
  if (!saved) throw new Error('You can only edit your own moves.');

  /* Bring this move's collection links in line with the form: remove the collections it left, add the
   * ones it joined, and leave the rest alone. Rebuilding them all would be one line shorter and would
   * quietly undo the order a dancer dragged their goals into, because that order lives in these rows.
   * (Two steps, so not atomic. Fine for a prototype.) */
  const categoryIds = [...new Set(input.categoryIds ?? [])];
  const existing = await linkRows(saved.id);
  const had = new Set(existing.map((r) => r.category_id));
  const gone = [...had].filter((id) => !categoryIds.includes(id));
  if (gone.length) {
    must(await supabase.from('move_categories').delete().eq('move_id', saved.id).in('category_id', gone));
  }
  const added = categoryIds.filter((id) => !had.has(id));
  if (added.length) await linkCategories(saved.id, added);
  const positions = new Map(existing.map((r) => [r.category_id, r.position]).filter(([, p]) => Number.isFinite(p)));
  return toMove({
    ...saved,
    move_categories: categoryIds.map((category_id) => ({
      category_id,
      position: positions.get(category_id),
    })),
  });
}

export async function setStatus(id, status) {
  requireUser();
  const next = STATUSES.some((s) => s.value === status) ? status : 'goal';
  const old = must(await supabase.from('moves').select('achieved_at').eq('id', id).maybeSingle());
  const row = {
    status: next,
    achieved_at: next === 'achieved' ? (old?.achieved_at ?? now()) : null,
    updated_at: now(),
  };
  let saved;
  try {
    saved = must(await supabase.from('moves').update(row).eq('id', id).select(MOVE_SELECT).maybeSingle());
  } catch (err) {
    /* The database was set up before Needs review existed and still only allows the first three. */
    if (/moves_status_check/.test(err.message)) {
      throw new Error('Needs review is not switched on for this project yet: run supabase/move-status.sql in the Supabase SQL editor, then try again.');
    }
    throw err;
  }
  if (!saved) throw new Error('You can only edit your own moves.');
  return toMove(saved);
}

export async function deleteMove(id) {
  requireUser();
  must(await supabase.from('moves').delete().eq('id', id));   // RLS only lets you delete your own
}

/* "Save to my goals" on someone else's move. Copies only the name and the dictionary link. */
export async function copyToMine(moveId) {
  requireUser();
  const source = await getMove(moveId);
  if (!source) throw new Error('That move is not available.');
  if (source.userId === me.id) throw new Error('That move is already yours.');
  const entry = source.dictEntryId ? await getEntry(source.dictEntryId) : null;
  const linked = entry?.status === 'approved' ? entry.id : null;
  const mine = await listMoves(me.id);
  const existing = mine.find((m) => (linked && m.dictEntryId === linked) || sameText(m.name, source.name));
  if (existing) return { move: existing, existed: true };
  /* Not rated: how hard it is for me is mine to say, not a copy of theirs or a made-up 3 (run 4,
   * K8). saveMove() still falls back to 3 until supabase/difficulty-optional.sql has been run. */
  const move = await saveMove({ name: source.name, status: 'goal', difficulty: null, dictEntryId: linked });

  /* It was saved as a goal, so it belongs on the home page too. */
  const goals = await goalsCategory(me.id);
  return { move: goals ? ((await addToCategory(move.id, goals.id)) ?? move) : move, existed: false };
}

/* ---------- collections (personal categories) ---------- */

/* The one collection every profile has: where a dancer keeps what they are working on. It is
 * created by a trigger when the profile is made (supabase/current-goals.sql), so a brand new
 * dancer already has somewhere to put the moves they are chasing. */
export const GOALS_NAME = 'Current goals';

/* A dancer's own "Current goals" collection always comes first. */
export async function listCategories(userId) {
  const rows = must(await supabase.from('categories').select('*').eq('user_id', userId));
  return rows.map(toCategory)
    .sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0) || byName(a, b));
}

export async function getCategory(id) {
  const row = must(await supabase.from('categories').select('*').eq('id', id).maybeSingle());
  return row ? toCategory(row) : null;
}

/* A new collection is open to invitations from the moment it is made: there is no "share" switch to
 * find, because the share box behind the people icon on its page is the whole question. `is_shared` is only the database
 * marker the policies read, not a choice offered to the dancer. The one caller that passes
 * `shared: false` is the automatic Current goals collection, which stays personal because it is the
 * home page's list. A project that has not run supabase/shared-collections.sql falls back to a
 * personal collection rather than refusing to make one. */
export async function createCategory(name, { shared = true } = {}) {
  requireUser();
  const clean = String(name ?? '').trim().slice(0, 40);
  if (!clean) throw new Error('Give the collection a name.');
  const existing = (await listCategories(me.id)).find((c) => sameText(c.name, clean));
  if (existing) return existing;

  const insert = (row) => supabase.from('categories').insert(row).select().single();
  let { data, error } = await insert(shared ? { name: clean, is_shared: true } : { name: clean });
  if (error && shared && missingSharedColumn(error.message)) {
    /* No is_shared column: the collection still gets made, as a personal one, and the screens that
     * offer invitations say which file to run. */
    sharedReady = false;
    ({ data, error } = await insert({ name: clean }));
  }
  if (error) throw new Error(shared ? explainShared(error.message) : error.message);
  return toCategory(data);
}

export async function renameCategory(id, name) {
  requireUser();
  const clean = String(name ?? '').trim().slice(0, 40);
  if (!clean) throw new Error('Give the collection a name.');
  if ((await getCategory(id))?.isDefault) throw new Error(`"${GOALS_NAME}" is the collection your home page uses, so it cannot be renamed.`);
  const clash = (await listCategories(me.id)).some((c) => c.id !== id && sameText(c.name, clean));
  if (clash) throw new Error('You already have a collection with that name.');
  const row = must(await supabase.from('categories').update({ name: clean }).eq('id', id).select().maybeSingle());
  if (!row) throw new Error('Collection not found.');
}

/* Deleting a collection never deletes moves; the links cascade away in the database. */
export async function deleteCategory(id) {
  requireUser();
  if ((await getCategory(id))?.isDefault) throw new Error(`"${GOALS_NAME}" is the collection your home page uses, so it cannot be deleted.`);
  must(await supabase.from('categories').delete().eq('id', id));
}

/* ---------- shared collections (a collection a class can join) ---------- */

/* Sharing is an invitation on a collection its owner has opened, and that is all it is: the owner
 * names a dancer, that dancer answers, and the membership row is written by the answer. The rules
 * live in supabase/shared-collections.sql. Until that file has been run there is no is_shared column
 * and no membership table, and rather than breaking every screen that lists collections the app
 * carries on with personal ones and says what to run where sharing is offered - the same way levels
 * and the social layer degrade. */
let sharedReady = true;
const SHARED_HINT = 'Shared collections are not switched on for this project yet: re-run '
  + 'supabase/shared-collections.sql in the Supabase SQL editor, then reload.';
const explainShared = (message) =>
  (/does not exist|schema cache|could not find|permission denied/i.test(message) ? SHARED_HINT : message);
const missingSharedColumn = (message) =>
  /is_shared/i.test(message) && /does not exist|schema cache|could not find/i.test(message);

/* False once the table turns out to be missing, so a screen can explain instead of offering an
 * invitation that could never be sent. */
export const sharedEnabled = () => sharedReady;

/* The collections this dancer has joined. listCategories() stays "the ones I own", because that is
 * the question half the app is asking (a profile's tiles, the rename rules); this is the other
 * half, and listMyCollections() puts the two back together. */
export async function listSharedCategories() {
  requireUser();
  if (!sharedReady) return [];
  try {
    /* Asked from the membership side, because that is the row that says "I joined": the category it
     * points at comes back embedded, and the policy on categories is what allows it to. */
    const rows = must(await supabase.from('category_members')
      .select('categories(*)')
      .eq('user_id', me.id));
    sharedReady = true;
    return rows.map((r) => r.categories).filter(Boolean).map(toCategory).sort(byName);
  } catch {
    /* Personal collections keep working; the screens that offer sharing say what to run. */
    sharedReady = false;
    return [];
  }
}

/* Everything one of my moves can be put in: mine first - Current goals at the very top - then the
 * collections I have joined. A collection cannot be both, so no id appears twice. */
export async function listMyCollections() {
  const user = requireUser();
  const [mine, joined] = await Promise.all([listCategories(user.id), listSharedCategories()]);
  return [...mine, ...joined.filter((c) => c.userId !== user.id)];
}

/* Whether this dancer may put moves in a collection: they own it, or they joined it. */
export async function categoryAccess(id) {
  requireUser();
  const cat = await getCategory(id);
  if (!cat) return { category: null, mine: false, member: false };
  if (cat.userId === me.id) return { category: cat, mine: true, member: true };
  const joined = await listSharedCategories();
  return { category: cat, mine: false, member: joined.some((c) => c.id === cat.id) };
}

/* Leaving is deleting my own membership row. The rows come back, because a delete that a policy
 * quietly refused still answers success - an empty list is the only evidence it did not happen.
 *
 * My moves come out of the collection with me: a class should not go on showing work by somebody
 * who has left. The moves themselves are untouched - they are only taken off that one list. */
export async function leaveCategory(id) {
  const user = requireUser();
  let rows;
  try {
    rows = must(await supabase.from('category_members').delete()
      .eq('category_id', id).eq('user_id', user.id).select());
  } catch (err) {
    throw new Error(explainShared(err.message));
  }
  if (!rows.length) throw new Error('You are not in that collection.');

  const mine = (await listMoves(user.id)).filter((m) => m.categoryIds.includes(id));
  for (const move of mine) await removeFromCategory(move.id, id);
}

/* The people in a shared collection, owner included, in the order they joined. */
export async function listCategoryMembers(id) {
  try {
    const rows = must(await supabase.from('category_members')
      .select('*, profiles(*)')
      .eq('category_id', id).order('joined_at'));
    return rows.map((r) => (r.profiles ? remember(r.profiles) : null)).filter(Boolean);
  } catch (err) {
    throw new Error(explainShared(err.message));
  }
}

/* ---------- invitations (the owner names a dancer; that dancer answers) ---------- */

/* Inviting is a separate switch from sharing, because it is a separate table and a project can have
 * the code in place without it. When the table is missing the screens that offer invitations say
 * which file to run, and everything already shared keeps working. */
let invitesReady = true;
const INVITES_HINT = 'Inviting dancers is not switched on for this project yet: re-run '
  + 'supabase/shared-collections.sql in the Supabase SQL editor, then reload.';
const missingInvites = (message) => /category_invites|does not exist|schema cache|could not find/i.test(message);
const explainInvites = (message) => (missingInvites(message) ? INVITES_HINT : message);

export const invitesEnabled = () => invitesReady;

/* The profiles behind a set of ids, in one request rather than one per row. An invitation names
 * another dancer, and a class collection can be waiting on several at once. */
async function profilesByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return new Map();
  const rows = must(await supabase.from('profiles').select('*').in('id', unique));
  return new Map(rows.map((r) => [r.id, remember(r)]));
}

/* What is waiting for me, newest first, with the collection and the dancer who sent it - which is
 * everything the screen needs to say who is asking and about what. An invitation to a collection
 * that has stopped being shared since is left out: there is nothing left to accept, and the press
 * would only come back with an error. */
export async function listMyInvites() {
  requireUser();
  if (!sharedReady || !invitesReady) return [];
  try {
    const rows = must(await supabase.from('category_invites')
      /* `is_shared` and not `*`: the select fails whole if the column is missing, which is the
       * signal that this project has not re-run supabase/shared-collections.sql - and saying so is
       * better than listing invitations into collections nothing thinks are shared. */
      .select('*, categories(id, name, user_id, is_shared)')
      .eq('invited_user_id', me.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false }));
    const owners = await profilesByIds(rows.map((r) => r.invited_by));
    invitesReady = true;
    return rows
      .filter((r) => r.categories && r.categories.is_shared)
      .map((r) => ({
        id: r.id,
        categoryId: r.categories.id,
        name: r.categories.name,
        ownerId: r.invited_by,
        ownerName: owners.get(r.invited_by)?.username ?? 'a dancer',
        createdAt: r.created_at,
      }));
  } catch {
    invitesReady = false;
    return [];
  }
}

/* Who an owner is waiting on for one collection. Declined and accepted invitations are left out: the
 * panel is a question ("has anybody not answered?"), not a history of the collection. */
export async function listCategoryInvites(id) {
  requireUser();
  if (!invitesReady) return [];
  let rows;
  try {
    rows = must(await supabase.from('category_invites').select('*')
      .eq('category_id', id).eq('status', 'pending').order('created_at'));
  } catch (err) {
    if (!missingInvites(err.message)) throw new Error(explainInvites(err.message));
    invitesReady = false;
    return [];
  }
  const people = await profilesByIds(rows.map((r) => r.invited_user_id));
  return rows.map((r) => ({
    id: r.id,
    userId: r.invited_user_id,
    username: people.get(r.invited_user_id)?.username ?? 'a dancer',
    createdAt: r.created_at,
  }));
}

/* Sends the invitation. The username is looked up and the rules are checked in the database, so the
 * app cannot invite somebody into a collection it does not own. An older personal collection is
 * opened to invitations here rather than being refused: the + beside Dancers is the only switch the
 * app offers, so pressing it is what "shared" means now. */
export async function inviteToCollection(id, username) {
  requireUser();
  const clean = String(username ?? '').trim().replace(/^@+/, '');
  if (!clean) throw new Error('Type the username of the dancer you want to invite.');
  const cat = await getCategory(id);
  if (!cat) throw new Error('That collection does not exist.');
  if (!cat.isShared) await setCategorySharing(id, true);
  let inviteId;
  try {
    inviteId = must(await supabase.rpc('invite_to_collection', { p_category: id, p_username: clean }));
  } catch (err) {
    throw new Error(explainInvites(err.message));
  }
  invitesReady = true;
  return inviteId;
}

/* Accepting or declining. The id comes back either way, because it is the collection the invitation
 * was about and the app goes there when it was accepted; the row's own answer is in the database. */
export async function respondToInvite(inviteId, accept) {
  requireUser();
  try {
    return must(await supabase.rpc('respond_to_collection_invite',
      { p_invite: inviteId, p_accept: !!accept }));
  } catch (err) {
    throw new Error(explainInvites(err.message));
  }
}

/* A dancer the owner wants out of a shared collection. Their membership and their moves' links to
 * this one list go together, the same way leaving takes them off it - the function in
 * supabase/shared-collections.sql does both, because a client may only delete its own membership
 * row and its own move links. */
export async function removeCategoryMember(id, userId) {
  requireUser();
  try {
    must(await supabase.rpc('remove_collection_member', { p_category: id, p_user: userId }));
  } catch (err) {
    throw new Error(explainInvites(err.message));
  }
}

/* An owner taking back an invitation nobody has answered. The rows come back for the same reason a
 * leave does: a delete no policy allows still reports success, and an empty list is the evidence. */
export async function cancelInvite(inviteId) {
  requireUser();
  let rows;
  try {
    rows = must(await supabase.from('category_invites').delete().eq('id', inviteId).select());
  } catch (err) {
    throw new Error(explainInvites(err.message));
  }
  if (!rows.length) throw new Error('That invitation is not yours to cancel.');
}

/* Every member's moves in one collection. What comes back is whatever the policies on public.moves
 * allow this dancer to see - a private account's move is filtered out of the answer rather than
 * being shown to the whole class - plus the links this dancer is allowed to read. */
export async function listCategoryMoves(id) {
  const select = 'move_id, moves(id, user_id, name, status, difficulty, entries, exits, combos, notes,'
    + ' dictionary_entry_id, achieved_at, updated_at, move_categories(category_id))';
  try {
    const rows = must(await supabase.from('move_categories').select(select).eq('category_id', id));
    const byId = new Map();
    for (const r of rows) if (r.moves) byId.set(r.moves.id, toMove(r.moves));
    return [...byId.values()];
  } catch (err) {
    throw new Error(explainShared(err.message));
  }
}

/* Open an existing collection to invitations, or close it again. Closing it takes everybody who
 * accepted back out and clears the invitations nobody answered - the trigger in the database does
 * that, so a class that is closed is closed. */
export async function setCategorySharing(id, shared) {
  requireUser();
  const cat = await getCategory(id);
  if (!cat) throw new Error('Collection not found.');
  if (cat.isDefault) throw new Error(`"${GOALS_NAME}" is the collection your home page uses, so it stays yours alone.`);
  const row = { is_shared: !!shared };
  let saved;
  try {
    saved = must(await supabase.from('categories').update(row).eq('id', id).select().maybeSingle());
  } catch (err) {
    throw new Error(explainShared(err.message));
  }
  if (!saved) throw new Error('Only the dancer who made a collection can share it.');
  return toCategory(saved);
}

/* ---------- current goals (the one collection every profile has) ---------- */

/* Finds a dancer's current-goals collection. `is_default` is the real marker; the name is only a
 * fallback, so accounts that existed before that file was run still find theirs. */
export async function goalsCategory(userId) {
  const rows = await listCategories(userId);
  return rows.find((c) => c.isDefault) ?? rows.find((c) => sameText(c.name, GOALS_NAME)) ?? null;
}

/* Mine, creating it when the database trigger has not (yet). */
export async function ensureGoalsCategory() {
  const user = requireUser();
  const existing = await goalsCategory(user.id);
  return existing ?? createCategory(GOALS_NAME, { shared: false });
}

/* This move's links, with their places when the column exists. The same one-column fallback as
 * moveRows, for the same reason: an edit must not fail because an optional column is not there. */
async function linkRows(moveId) {
  if (goalOrderReady) {
    const { data, error } = await supabase.from('move_categories')
      .select('category_id, position').eq('move_id', moveId);
    if (!error) return data;
    if (!isMissingPosition(error)) throw new Error(error.message);
    goalOrderReady = false;
  }
  return must(await supabase.from('move_categories').select('category_id').eq('move_id', moveId));
}

/* The place a new link takes: after everything already in the collection, so a goal added today lands
 * at the bottom of a list rearranged by hand rather than above all of it. Null when the column is not
 * there, which is what the caller needs to know to insert the link without one. */
async function nextPosition(categoryId) {
  if (!goalOrderReady) return null;
  const { data, error } = await supabase.from('move_categories').select('position').eq('category_id', categoryId);
  if (error) {
    if (!isMissingPosition(error)) throw new Error(error.message);
    goalOrderReady = false;
    return null;
  }
  return (data ?? []).reduce((next, r) => Math.max(next, (r.position ?? 0) + 1), 0);
}

/* Links a move to collections, giving each link the next free place. Inserting the place is what fails
 * when goal-order.sql has not been run, and the insert is retried without it - so a move still reaches
 * the list, in the order the list falls back on, rather than not being added at all. */
async function linkCategories(moveId, categoryIds) {
  if (goalOrderReady) {
    try {
      const rows = [];
      for (const categoryId of categoryIds) {
        rows.push({ move_id: moveId, category_id: categoryId, position: await nextPosition(categoryId) });
      }
      must(await supabase.from('move_categories').insert(rows));
      return;
    } catch (err) {
      if (!isMissingPosition(err)) throw err;
      goalOrderReady = false;
    }
  }
  must(await supabase.from('move_categories')
    .insert(categoryIds.map((categoryId) => ({ move_id: moveId, category_id: categoryId }))));
}

/* Adds one of my moves to a collection and leaves its other links alone. */
export async function addToCategory(moveId, categoryId) {
  requireUser();
  const move = await getMove(moveId);
  if (!move) throw new Error('That move is not available.');
  if (move.userId !== me.id) throw new Error('You can only add your own moves to a collection.');
  if (move.categoryIds.includes(categoryId)) return move;
  await linkCategories(moveId, [categoryId]);
  return getMove(moveId);
}

/* The order a dancer arranged by dragging the cards in Current goals: one row per move in that
 * collection, renumbered from the top. The place belongs to the link rather than to the move, because
 * the same move can sit in a different place in each collection - and in one place in none of them.
 *
 * Written row by row rather than as one upsert: an upsert has to name a conflict target, and this only
 * needs the update policy, so it works whatever the table's key is called. */
export async function setCategoryOrder(categoryId, moveIds) {
  requireUser();
  if (!categoryId) throw new Error('That collection is not available.');
  const ids = [...new Set(moveIds.filter(Boolean))];
  if (!ids.length) return;
  const refused = new Error(GOAL_ORDER_HINT);
  for (const [position, moveId] of ids.entries()) {
    let rows;
    try {
      rows = must(await supabase.from('move_categories').update({ position })
        .eq('move_id', moveId).eq('category_id', categoryId).select('move_id'));
    } catch (err) {
      if (!isMissingPosition(err) && !/row-level|permission|policy/i.test(err.message)) throw err;
      goalOrderReady = false;
      throw refused;
    }
    /* The rows that come back are the only evidence the place was written: a policy that refuses an
     * update does not raise an error, it reports success and changes nothing. Asking for the row is
     * what stops a refused save from looking like a saved one until the next page load. */
    if (!rows.length) {
      goalOrderReady = false;
      throw refused;
    }
  }
  goalOrderReady = true;
}

export async function removeFromCategory(moveId, categoryId) {
  requireUser();
  must(await supabase.from('move_categories').delete().eq('move_id', moveId).eq('category_id', categoryId));
  return getMove(moveId);
}

/* ---------- pole dictionary ---------- */

/* Approved entries plus my own pending suggestions. Also records which members logged each entry,
 * which entryUsers() and entryUsage() read. (Both only ever see moves you are allowed to see.) */
export async function listEntries() {
  const rows = must(await supabase.from('dictionary_entries').select('*, moves(user_id)'));
  const visible = rows.filter((r) => r.status === 'approved' || r.submitted_by === me?.id);
  for (const r of visible) {
    usage.set(r.id, new Set((r.moves ?? []).map((m) => m.user_id).filter(Boolean)));
  }
  /* One extra query for every dancer behind those ids, so the dictionary can show whose moves a trick is
   * without asking once per row. A profile this dancer may not read simply does not come back, and
   * the trick then shows one fewer face - exactly who the old count left out too. */
  await loadProfiles([...new Set([...usage.values()].flatMap((ids) => [...ids]))]);
  await loadLevels();          // the level every row of the dictionary wears, in the same round trip
  /* The list is also the live index of what the dictionary is called, which is what entryNamed() answers
   * from - a chip reading "Fireman spin" on a move links to this entry, not to a second one. */
  indexEntries(visible.map(toEntry));
  return visible.map(toEntry).sort(byName);
}

/* A trick's name in Title Case: the first letter of every word is made a capital ("fireman spin" →
 * "Fireman Spin"), and nothing else is touched, so a capital typed mid-word ("McGill") stays. Runs of
 * spaces become one. (owner, 2026-12-01) */
export const trickName = (name) => String(name ?? '').trim().replace(/\s+/g, ' ')
  .replace(/(^|\s)(\p{Ll})/gu, (_, gap, ch) => gap + ch.toUpperCase());

/* An admin renaming a trick. The dictionary_entries_admin_update policy in admins.sql allows it. */
export async function renameEntry(id, name) {
  requireUser();
  const clean = trickName(name).slice(0, 60);
  if (!clean) throw new Error('Give the trick a name.');
  let row;
  try {
    row = must(await supabase.from('dictionary_entries').update({ name: clean }).eq('id', id).select().maybeSingle());
  } catch (err) {
    if (/duplicate key|unique/i.test(err.message)) throw new Error(`“${clean}” is already in the dictionary.`);
    throw err;
  }
  if (!row) throw new Error('Only an admin can rename a trick.');
  entryIndex.clear();
  return toEntry(row);
}

export async function getEntry(id) {
  const row = must(await supabase.from('dictionary_entries').select('*').eq('id', id).maybeSingle());
  if (!row) return null;
  return row.status === 'approved' || row.submitted_by === me?.id ? toEntry(row) : null;
}

export const entryUsage = (id) => usage.get(id)?.size ?? 0;   // synchronous, filled by listEntries()

/* The members themselves, for the mini avatars the dictionary draws. Read from the same cache, so it is
 * only ever as complete as the last listEntries(), and anyone whose profile this dancer cannot read
 * is left out rather than shown as a blank face. */
export const entryUsers = (id) =>
  [...(usage.get(id) ?? [])].map((uid) => profiles.get(uid)).filter(Boolean);

/* The dictionary's tricks by name, so a piece of text a dancer typed - an entry or an exit on a move - can
 * be linked to the trick it names. Keyed on the trimmed lowercase name, which is the same rule the
 * add-move form matches a typed name against, so a chip links exactly where a new move would link.
 *
 * Filled by listEntries(), like the other two caches above; a screen that needs it without having
 * listed the entries asks for it first (see loadEntryIndex below). */
const entryIndex = new Map();
const indexEntries = (entries) => {
  for (const e of entries) entryIndex.set(e.name.trim().toLowerCase(), e);
  return entryIndex;
};
/* Synchronous, reads the cache. null when nothing has been loaded yet, which is how the caller tells
 * "no trick by that name" from "nobody has looked yet". */
export const entryNamed = (text) => (entryIndex.size ? entryIndex.get(String(text).trim().toLowerCase()) ?? null : null);

/* The index on its own, for a screen that shows chips of names without showing the dictionary. One query,
 * and it fills the same cache listEntries() fills. */
export async function loadEntryIndex() {
  if (!entryIndex.size) indexEntries(await listEntries());
  return entryIndex;
}

/* Every entry and exit the members have written on their own moves of this trick, counted.
 *
 * This is the question a shared trick can answer and a single move cannot: the trick is one thing,
 * but forty dancers describe getting into it in their own words, and the words that come up over and
 * over are the ones worth knowing. Row level security decides whose moves are counted - a private
 * account's moves are simply not in the answer, the same way they are not in the feed. */
export async function entryParts(entryId) {
  requireUser();
  if (!entryId) return { entries: [], exits: [], combos: [] };
  let rows = [];
  try {
    rows = must(await supabase.from('moves').select('entries, exits, combos').eq('dictionary_entry_id', entryId));
  } catch (err) {
    throw new Error(/does not exist|schema cache|permission denied/i.test(err.message)
      ? 'The entries and exits of a trick could not be read: the moves table needs the two list columns this app already writes.'
      : err.message);
  }

  /* Counted case- and space-insensitively, or "Wrist grip" and "wrist grip " would be two answers to
   * one question. The first spelling seen is the one shown, because it is the one a member typed. */
  const tally = (list) => {
    const seen = new Map();
    for (const raw of rows.flatMap((r) => r[list] ?? [])) {
      const text = String(raw ?? '').trim().slice(0, 80);
      if (!text) continue;
      const key = text.toLowerCase();
      const found = seen.get(key);
      if (found) found.count += 1;
      else seen.set(key, { text, count: 1 });
    }
    /* Most members first - the commonest way in is the one worth reading - then alphabetically, so
     * the order never depends on which row the database happened to hand back first. */
    return [...seen.values()].sort((a, b) => b.count - a.count || a.text.localeCompare(b.text, undefined, { sensitivity: 'base' }));
  };

  return { entries: tally('entries'), exits: tally('exits'), combos: tally('combos') };
};

/* ---------- the other names a trick goes by ---------- */

/* An alias is what dancers actually call a trick, filed under the one canonical name. The whole table
 * is read at start-up for the same reason the levels are: the dictionary's search box has to match a trick
 * by any of its names, and a search that asked the database per keystroke would be unusable. It is a
 * small table of short strings, and supabase/aliases.sql keeps it to tricks the reader may see. */
let aliases = [];              // every alias this dancer may read
let aliasesReady = true;       // false once the table turns out to be missing
const ALIASES_HINT = 'Nicknames for tricks are not switched on for this project yet: run supabase/aliases.sql in the Supabase SQL editor, then reload.';
const explainAliases = (message) =>
  (/does not exist|schema cache|permission denied|could not find/i.test(message) ? ALIASES_HINT : message);

/* True once supabase/aliases.sql has been run. */
export const aliasesEnabled = () => aliasesReady;

const toAlias = (r) => ({
  id: r.id, entryId: r.dictionary_entry_id, alias: r.alias,
  addedBy: r.added_by ?? null, createdAt: r.created_at,
});

/* Synchronous, reads the cache: every alias of one trick, oldest first, so the nickname somebody
 * just added appears where they expect it rather than in whatever order the table holds them. */
export const entryAliases = (entryId) => aliases.filter((a) => a.entryId === entryId);

/* Every alias, for the search box. Same cache, no query. */
export const allAliases = () => aliases;

async function refreshAliases() {
  aliases = [];
  aliasesReady = true;
  if (!me) return aliases;
  try {
    const rows = must(await supabase.from('entry_aliases').select('*').order('created_at'));
    aliases = rows.map(toAlias);
  } catch {
    /* Like the levels, the studios and the follows: the rest of the app carries on without it. */
    aliasesReady = false;
  }
  return aliases;
}

/* Adds a nickname to a trick, or hands back the one already there. aliases.sql has a unique index on
 * the trick and the alias, so adding the same name twice would fail - and "that is already listed" is
 * not a mistake worth an error message. */
export async function addEntryAlias(entryId, value) {
  requireUser();
  const entry = await getEntry(entryId);
  if (!entry) throw new Error('That trick is not available.');
  const text = String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (text.length < 2) throw new Error('Write the other name this trick goes by (at least two characters).');
  /* The name is not an alias of itself, and the database cannot say so - only the app knows which row
   * the name came from. */
  if (sameText(text, entry.name)) throw new Error(`${entry.name} is already the trick's name.`);

  const existing = aliases.find((a) => a.entryId === entryId && sameText(a.alias, text));
  if (existing) return existing;

  let row;
  try {
    row = must(await supabase.from('entry_aliases')
      .insert({ dictionary_entry_id: entryId, alias: text }).select().single());
  } catch (err) {
    /* Lost a race with another member typing the same name: hand back theirs. */
    if (/duplicate key|unique/i.test(err.message)) {
      await refreshAliases();
      const now = aliases.find((a) => a.entryId === entryId && sameText(a.alias, text));
      if (now) return now;
    }
    throw new Error(explainAliases(err.message));
  }

  const alias = toAlias(row);
  aliases = [...aliases, alias];
  return alias;
}

/* Takes a nickname off a trick. Yours, or an admin's - the rules aliases.sql writes. Asking for the
 * deleted row back is what tells a refusal from a success, the way every other delete in this file
 * does it: a policy that matches nothing still answers without an error. */
export async function removeEntryAlias(id) {
  requireUser();
  let rows;
  try {
    rows = must(await supabase.from('entry_aliases').delete().eq('id', id).select());
  } catch (err) {
    throw new Error(explainAliases(err.message));
  }
  if (!rows.length) {
    throw new Error('That name could not be removed: only the member who added it, or an admin, can take it off.');
  }
  aliases = aliases.filter((a) => a.id !== id);
}

/* ---------- difficulty: a dancer's own rating, and the community's ---------- */

/* How hard a move is for the dancer who logged it, gentlest first. `value` is the 1-5 the moves
 * table stores (a check constraint keeps it in that range) and `label` is what a dancer reads.
 *
 * These words are deliberately not the dictionary's Beginner / Intermediate / Advanced (LEVELS,
 * below). That scale is the community's view of a trick; this one is how it feels in one body, and
 * a move can be Brutal for you and Beginner for the room. Keeping the vocabularies apart is what
 * stops the two from being read as the same claim. Only the words changed: the stored numbers are
 * the same, so every existing move keeps its rating.
 *
 * The order is the order of the bars in the move form and of the segments in the meter on a move's
 * page, so it lives here once instead of in each screen. */
export const DIFFICULTIES = [
  { value: 1, label: 'Easy' },
  { value: 2, label: 'Comfortable' },
  { value: 3, label: 'Challenging' },
  { value: 4, label: 'Tough' },
  { value: 5, label: 'Brutal' },
];

/* '' for anything that is not one of the five, so a hand-edited row shows no made-up level. */
export const difficultyLabel = (value) =>
  DIFFICULTIES.find((d) => d.value === Number(value))?.label ?? '';

/* The three things a dancer can say about a trick, gentlest first. `value` is what the database
 * stores - entry_levels.level, pinned by a check constraint in supabase/levels.sql - and `label` is
 * what a dancer reads. The order is the order of the pills on a trick's page and of the bars under
 * them, so it lives here once instead of in each screen. */
export const LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'beginner-plus', label: 'Beginner+' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'intermediate-plus', label: 'Intermediate+' },
  { value: 'advanced', label: 'Advanced' },
];

const LEVEL_SETUP_HINT = 'Community difficulty is not switched on for this project yet: run supabase/levels.sql in the Supabase SQL editor, then reload.';
const explainLevels = (message) =>
  (/does not exist|schema cache|permission denied|could not find the function/i.test(message)
    ? LEVEL_SETUP_HINT : message);

let levelsReady = true;        // false once entry_level_totals() turns out to be missing
const levelVotes = new Map();  // entry id -> { counts: { beginner, intermediate, advanced }, mine }

/* False when supabase/levels.sql has not been run, so a screen can say what to do instead of drawing
 * three bars that will never fill. */
export const levelsEnabled = () => levelsReady;

/* Every trick's totals in one call, because the dictionary puts a level on every row. The database hands
 * back counts and whether one of them is mine - never another dancer's answer (see levels.sql). */
async function loadLevels() {
  levelVotes.clear();
  levelsReady = true;
  if (!me) return;
  try {
    const rows = must(await supabase.rpc('entry_level_totals'));
    for (const r of rows) {
      const tally = levelVotes.get(r.entry_id) ?? { counts: {}, mine: null };
      tally.counts[r.level] = Number(r.votes);
      if (r.mine) tally.mine = r.level;
      levelVotes.set(r.entry_id, tally);
    }
  } catch {
    /* Like the social layer: the rest of the app carries on without it rather than breaking. */
    levelsReady = false;
  }
}

/* Synchronous, reads what loadLevels() filled. Always answers for all three levels, so a screen can
 * draw three bars without checking for gaps, and says lead: null when nobody has voted rather than
 * inventing a favourite. */
export const LEVEL_MIN_VOTES = 6;

export function entryLevel(entryId) {
  const tally = levelVotes.get(entryId);
  const counts = {};
  let total = 0;
  for (const { value } of LEVELS) {
    counts[value] = tally?.counts[value] ?? 0;
    total += counts[value];
  }

  const percents = {};
  for (const { value } of LEVELS) percents[value] = total ? Math.round((counts[value] / total) * 100) : 0;

  /* The level most members chose. A tie goes to the gentler answer, which is the more careful claim
   * to make about a trick. */
  let top = null;
  for (const { value } of LEVELS) if (counts[value] > 0 && (!top || counts[value] > counts[top])) top = value;

  /* One number for sorting by level: 1 beginner up to 5 advanced. null with no votes, so a sort can
   * put the unrated tricks last instead of pretending they are easy. */
  const rank = (value) => LEVELS.findIndex((l) => l.value === value) + 1;
  const average = total ? LEVELS.reduce((sum, { value }) => sum + rank(value) * counts[value], 0) / total : null;

  /* The level the trick is shown at. A handful of votes is not an answer, so below LEVEL_MIN_VOTES a
   * trick stays Unrated. From there: the level more than half the voters chose, and when no level
   * has a majority, the average of all the votes rounded to the nearest step. */
  let lead = null;
  if (total >= LEVEL_MIN_VOTES) {
    const majority = LEVELS.find(({ value }) => counts[value] * 2 > total)?.value;
    lead = majority ?? LEVELS[Math.min(LEVELS.length, Math.max(1, Math.round(average))) - 1].value;
  }

  return { counts, percents, total, mine: tally?.mine ?? null, lead, top, average };
}

export const levelLabel = (value) => LEVELS.find((l) => l.value === value)?.label ?? '';

/* Record or change my answer for one trick. An upsert, because one dancer gets one vote per trick:
 * answering again edits that row rather than counting twice. */
export async function setEntryLevel(entryId, level) {
  const user = requireUser();
  if (!LEVELS.some((l) => l.value === level)) throw new Error('Pick a level.');
  try {
    must(await supabase.from('entry_levels')
      .upsert(
        { dictionary_entry_id: entryId, user_id: user.id, level, updated_at: now() },
        { onConflict: 'dictionary_entry_id,user_id' },
      )
      .select());
  } catch (err) {
    throw new Error(explainLevels(err.message));
  }

  /* Keep the cache in step, so the page redraws from it without asking the database again. */
  const tally = levelVotes.get(entryId) ?? { counts: {}, mine: null };
  if (tally.mine && tally.mine !== level) tally.counts[tally.mine] = Math.max(0, (tally.counts[tally.mine] ?? 1) - 1);
  if (tally.mine !== level) tally.counts[level] = (tally.counts[level] ?? 0) + 1;
  tally.mine = level;
  levelVotes.set(entryId, tally);
  return level;
}

/* Suggest a new trick. If the name already exists (approved, or mine and pending) the existing
 * entry is returned instead. Admin submissions are approved immediately; others wait for review. */
export async function submitEntry(name) {
  requireUser();
  const clean = trickName(name).slice(0, 60);
  if (!clean) throw new Error('Enter a trick name.');

  const findExisting = async () => {
    const rows = must(await supabase.from('dictionary_entries').select('*').ilike('name', escapeLike(clean)));
    return rows.map(toEntry).find((e) => e.status === 'approved' || e.submittedBy === me.id);
  };

  const existing = await findExisting();
  if (existing) return { entry: existing, created: false };

  const { data, error } = await supabase.from('dictionary_entries')
    .insert({ name: clean, status: me.isAdmin ? 'approved' : 'pending' }).select().single();
  if (error?.code === '23505') {                       // someone approved the same name a moment ago
    const again = await findExisting();
    if (again) return { entry: again, created: false };
  }
  if (error) throw new Error(error.message);
  return { entry: toEntry(data), created: true };
}

export async function listPending() {
  if (!me?.isAdmin) throw new Error('Admins only.');
  const rows = must(await supabase.from('dictionary_entries')
    .select('*, submitter:profiles!submitted_by(username)')
    .eq('status', 'pending').order('created_at'));
  for (const r of rows) if (r.submitted_by && r.submitter) usernames.set(r.submitted_by, r.submitter.username);
  pending = rows.length;
  return rows.map(toEntry);
}

/* An admin deletes a trick from the dictionary (owner, 2026-12-01). supabase/admins.sql already has the
 * policy (dictionary_entries_admin_delete). Moves that were linked to it stay in their owners' lists
 * and lose the link; its other names, level votes and the photos and videos on its page go with it. */
export async function deleteEntry(id) {
  if (!me?.isAdmin) throw new Error('Only an admin can delete a trick.');
  const { data, error } = await supabase.from('dictionary_entries').delete().eq('id', id).select('id');
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error('That trick could not be deleted. It may already be gone, or your admin rights need supabase/admins.sql.');
  entryIndex.clear();
  await refreshPendingCount();
}

/* Approve publishes the entry. Reject deletes it, and moves that used it lose the link. */
export async function reviewEntry(id, approve) {
  if (!me?.isAdmin) throw new Error('Admins only.');
  const base = supabase.from('dictionary_entries');
  const query = approve
    ? base.update({ status: 'approved' }).eq('id', id).eq('status', 'pending')
    : base.delete().eq('id', id).eq('status', 'pending');
  const { data, error } = await query.select('id');
  if (error?.code === '23505') {
    throw new Error('An approved entry with that name already exists. Reject this one instead.');
  }
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error('That submission is no longer pending.');
  await refreshPendingCount();
}

/* ---------- photos & videos ---------- */

const BUCKET = 'media';
const JOURNAL_BUCKET = 'journal';
/* Keep in step with file_size_limit in supabase/media.sql, and with the project's own limit in
 * Supabase -> Storage -> Settings. */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const toMedia = (r) => ({
  id: r.id, ownerId: r.owner_id, moveId: r.move_id, entryId: r.dictionary_entry_id,
  path: r.storage_path, kind: r.kind, mime: r.mime_type, size: r.size_bytes,
  caption: r.caption, createdAt: r.created_at,
});

/* Signed URLs, because the bucket is private: who may see a file is decided by the storage
 * policies, not by a guessable public address. One call covers the whole list. */
export async function listMedia({ moveId = null, entryId = null } = {}) {
  requireUser();
  const value = moveId ?? entryId;
  if (!value) throw new Error('Media belongs to a move or a dictionary entry.');
  const rows = must(await supabase.from('media').select('*')
    .eq(moveId ? 'move_id' : 'dictionary_entry_id', value).order('created_at'));
  if (!rows.length) return [];

  const { data: signed } = await supabase.storage.from(BUCKET)
    .createSignedUrls(rows.map((r) => r.storage_path), 3600);
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
  return rows.map((r) => ({ ...toMedia(r), url: urls.get(r.storage_path) ?? '' }));
}

const SETUP_HINT = 'Uploads are not switched on for this project yet: run supabase/media.sql in the Supabase SQL editor.';

/* Turns the raw storage and database errors into the thing to do about them. */
function explainUpload(message) {
  if (/bucket not found/i.test(message)) return SETUP_HINT;
  if (/maximum allowed size|too large|exceeded/i.test(message)) {
    return `That file is too big. Keep uploads under ${Math.round(MAX_UPLOAD_BYTES / 1048576)} MB.`;
  }
  if (/mime|content type/i.test(message)) {
    return 'That file type is not allowed. Use a JPG, PNG, WebP or GIF, or an MP4, WebM or MOV video.';
  }
  return message;
}

/* Uploads one file and records it. `moveId` or `entryId` says what it belongs to. */
export async function uploadMedia(file, { moveId = null, entryId = null, caption = '' } = {}) {
  const user = requireUser();
  if (!file) throw new Error('Pick a photo or a video first.');
  if (!moveId && !entryId) throw new Error('Media belongs to a move or a dictionary entry.');
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`${file.name || 'That file'} is ${(file.size / 1048576).toFixed(1)} MB. Keep uploads under ${Math.round(MAX_UPLOAD_BYTES / 1048576)} MB.`);
  }
  const kind = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'photo' : null;
  if (!kind) throw new Error('Only photos and videos can be uploaded.');

  /* One folder per dancer, so the storage policies can read ownership straight off the path. */
  const ext = (file.name.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5)
    || (kind === 'photo' ? 'jpg' : 'mp4');
  const path = `${user.id}/${uuid()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false });
  if (error) throw new Error(explainUpload(error.message));

  try {
    const row = must(await supabase.from('media').insert({
      storage_path: path,
      kind,
      mime_type: file.type || null,
      size_bytes: file.size,
      caption: String(caption ?? '').trim().slice(0, 200) || null,
      move_id: moveId,
      dictionary_entry_id: entryId,
    }).select().single());
    return toMedia(row);
  } catch (err) {
    // Never leave a file behind when its row was rejected.
    await supabase.storage.from(BUCKET).remove([path]);
    throw /does not exist|schema cache|permission denied/i.test(err.message) ? new Error(SETUP_HINT) : err;
  }
}

/* Removes the row and then the file. The storage policy only lets you delete your own. */
export async function removeMedia(media) {
  requireUser();
  if (!media?.id || !media?.path) throw new Error('That file is no longer there.');
  must(await supabase.from('media').delete().eq('id', media.id));
  await supabase.storage.from(BUCKET).remove([media.path]);
}

/* ---------- following ---------- */

let following = new Set();   // the profile ids I follow, filled with the session
let socialReady = true;      // false once the follows table turns out to be missing

/* False when supabase/social.sql has not been run, so a screen can say so instead of breaking. */
export const socialEnabled = () => socialReady;

export async function refreshFollowing() {
  following = new Set();
  socialReady = true;
  if (!me) return following;
  try {
    const rows = must(await supabase.from('follows').select('followee_id').eq('follower_id', me.id));
    following = new Set(rows.map((r) => r.followee_id));
  } catch {
    /* The table is not there yet. Everything except following still works, so carry on quietly and
     * let the screens that need it say what to run. */
    socialReady = false;
  }
  return following;
}

/* Synchronous, reads the cache filled by refreshFollowing(). */
export const followingIds = () => following;
export const isFollowing = (id) => following.has(id);

export async function follow(userId) {
  const user = requireUser();
  if (userId === user.id) throw new Error('You cannot follow yourself.');
  try {
    must(await supabase.from('follows').insert({ follower_id: user.id, followee_id: userId }));
  } catch (err) {
    throw new Error(explainSocial(err.message));
  }
  following.add(userId);
}

export async function unfollow(userId) {
  const user = requireUser();
  try {
    must(await supabase.from('follows').delete().eq('follower_id', user.id).eq('followee_id', userId));
  } catch (err) {
    throw new Error(explainSocial(err.message));
  }
  following.delete(userId);
}

const REMOVE_FOLLOWER_HINT = 'Removing a follower is not switched on for this project yet: run supabase/social.sql in the Supabase SQL editor. Until then you can still unfollow other members.';

/* Takes a follow off you - the opposite direction from unfollow(). Requires the
 * follows_remove_follower policy in supabase/social.sql, because a dancer deleting a row that
 * points at them is a different permission from deleting a row they made. */
export async function removeFollower(followerId) {
  const user = requireUser();
  if (followerId === user.id) throw new Error('You cannot remove yourself.');
  let removed;
  try {
    /* Asking for the deleted rows back is the whole point: a policy that refuses matches no rows,
     * and Supabase reports that as a plain success rather than an error, so without this the screen
     * would claim a follower was removed while nothing changed. */
    removed = must(await supabase.from('follows')
      .delete().eq('follower_id', followerId).eq('followee_id', user.id).select('follower_id'));
  } catch (err) {
    throw new Error(explainSocial(err.message));
  }
  if (!removed.length) throw new Error(REMOVE_FOLLOWER_HINT);
}

/* A dancer's follows, split the way a profile shows them.
 *
 *   friends   - accounts this one follows that follow back. Two profiles pointing at each other is
 *               what makes a friendship, so it is worked out here rather than stored anywhere: no
 *               second table to keep in step, and it cannot drift out of agreement with the follows.
 *   following - accounts this one follows that have not followed back yet. Because friends is the
 *               other half of the same set, the two lists never repeat a dancer, and neither shows
 *               someone who only follows them.
 *   followers - everyone pointing at this account, which the count on the profile uses.
 *
 * Two plain selects, and the follows table is readable by any signed-in dancer, so this works on
 * anyone's profile the same way the count did. Names come from a second query because a follow
 * stores only ids. */
export async function followLists(userId) {
  const [inbound, outbound] = await Promise.all([
    supabase.from('follows').select('follower_id').eq('followee_id', userId),
    supabase.from('follows').select('followee_id').eq('follower_id', userId),
  ]);
  const failed = inbound.error ?? outbound.error;
  if (failed) throw new Error(explainSocial(failed.message));

  const followerIds = inbound.data.map((r) => r.follower_id);
  const followeeIds = outbound.data.map((r) => r.followee_id);
  await loadProfiles([...new Set([...followerIds, ...followeeIds])]);

  const followersOf = new Set(followerIds);
  const asPeople = (ids) => ids.map((id) => profiles.get(id)).filter(Boolean);
  const followedBack = followeeIds.filter((id) => followersOf.has(id));

  return {
    followers: asPeople(followerIds),
    friends: asPeople(followedBack).sort(byUsername),
    following: asPeople(followeeIds.filter((id) => !followersOf.has(id))).sort(byUsername),
  };
}

/* ---------- community feed ---------- */

/* Loads these profiles into the cache and hands them back by id. */
async function loadProfiles(ids) {
  const out = new Map();
  if (!ids.length) return out;
  for (const row of must(await supabase.from('profiles').select('*').in('id', ids))) {
    out.set(row.id, remember(row));
  }
  return out;
}

/* The newest moves this dancer is allowed to see: their own plus everyone public. Row level
 * security decides that, so this is a plain select. Usernames come from a second query because
 * moves.user_id points at auth.users, which the API does not expose. */
export async function feedMoves(limit = 20) {
  requireUser();
  const rows = must(await supabase.from('moves').select(MOVE_SELECT)
    .order('updated_at', { ascending: false }).limit(limit));
  const owners = await loadProfiles([...new Set(rows.map((r) => r.user_id))]);
  return rows.map((r) => ({ ...toMove(r), owner: owners.get(r.user_id) })).filter((m) => m.owner);
}

/* The newest uploads, each with its parent (a move or a trick) and the dancer who posted it. */
export async function feedMedia(limit = 12) {
  requireUser();
  const rows = must(await supabase.from('media').select('*')
    .order('created_at', { ascending: false }).limit(limit));
  if (!rows.length) return [];

  const owners = await loadProfiles([...new Set(rows.map((r) => r.owner_id))]);
  const parents = new Map();
  const moveIds = [...new Set(rows.map((r) => r.move_id).filter(Boolean))];
  const entryIds = [...new Set(rows.map((r) => r.dictionary_entry_id).filter(Boolean))];
  if (moveIds.length) {
    for (const m of must(await supabase.from('moves').select('id, name, user_id').in('id', moveIds))) {
      parents.set(m.id, { kind: 'move', id: m.id, name: m.name, ownerId: m.user_id });
    }
  }
  if (entryIds.length) {
    for (const e of must(await supabase.from('dictionary_entries').select('id, name').in('id', entryIds))) {
      parents.set(e.id, { kind: 'trick', id: e.id, name: e.name, ownerId: null });
    }
  }

  const { data: signed } = await supabase.storage.from(BUCKET)
    .createSignedUrls(rows.map((r) => r.storage_path), 3600);
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  /* A file whose parent this dancer may not see is dropped rather than shown as a dead tile: the
   * parent query obeys the same policies as a move or trick page, so it simply does not resolve. */
  return rows.map((r) => ({
    ...toMedia(r),
    url: urls.get(r.storage_path) ?? '',
    owner: owners.get(r.owner_id),
    parent: parents.get(r.move_id ?? r.dictionary_entry_id) ?? null,
  })).filter((m) => m.owner && m.parent);
}

/* ---------- studios ---------- */

let studios = [];              // the directory, sorted for a dropdown
let studiosReady = true;       // false once the studios table turns out to be missing
let studioInstagramReady = true;   // false until studios.instagram exists

/* False when supabase/studios.sql has not been run, so a screen can say what to do rather than
 * drawing an empty dropdown and letting the dancer wonder whether anyone is on it. */
const explainStudios = (message) =>
  (/does not exist|schema cache|permission denied|could not find/i.test(message) ? STUDIOS_HINT : message);

export const studiosEnabled = () => studiosReady;
export const listStudios = () => studios;
export const studioById = (id) => studios.find((s) => s.id === id) ?? null;

/* True once supabase/studio-instagram.sql has added the column, so the page can say what to run
 * instead of offering a + that cannot save. */
export const studioInstagramEnabled = () => studioInstagramReady;

/* "Studio 54 - Leeds", or just the name when nobody said which city. Used for the dropdown, which
 * is where two studios with the same name have to be told apart. */
export const studioLabel = (studio) =>
  (!studio ? '' : studio.city ? `${studio.name} — ${studio.city}` : studio.name);

/* Where a dancer trains, in their own order. A dancer lists as many studios as they like
 * (supabase/home-studios.sql) and the order is theirs to set, so this is the whole list and the first
 * one is the one a profile leads with. The cache is filled at start-up with everyone's rows in one
 * call, the way the studio directory itself is - which is also what lets the Community filter ask
 * "who is at this studio" without a query per member. */
const homeStudios = new Map();   // dancer id -> [studio id, ...] in the dancer's own order
let homeStudiosReady = true;     // false once profile_studios turns out to be missing

/* True once supabase/home-studios.sql has been run, so the editor can say what to run instead of
 * offering a list it cannot save. */
export const homeStudiosEnabled = () => homeStudiosReady;

/* Every studio a dancer has listed, in their order. Answers [] for someone who has not said, which is
 * an ordinary answer rather than a missing one.
 *
 * Until supabase/home-studios.sql has been run there is no list to read, and the one column a profile
 * has always had stands in for it: one studio, which is what those screens showed before. */
export const studiosOf = (user) => {
  if (!user?.id) return [];
  if (!homeStudiosReady) return [studioById(user.homeStudioId)].filter(Boolean);
  return (homeStudios.get(user.id) ?? []).map(studioById).filter(Boolean);
};

/* The one a profile leads with: the top of their list, or null when they have not listed any. */
export const studioOf = (user) => studiosOf(user)[0] ?? null;

async function refreshHomeStudios() {
  homeStudios.clear();
  homeStudiosReady = true;
  if (!me) return homeStudios;
  try {
    const rows = must(await supabase.from('profile_studios')
      .select('user_id, studio_id, position').order('position').order('added_at'));
    for (const r of rows) {
      homeStudios.set(r.user_id, [...(homeStudios.get(r.user_id) ?? []), r.studio_id]);
    }
  } catch {
    /* The rest of the app carries on: a profile simply shows no studio until the file has been run. */
    homeStudios.clear();
    homeStudiosReady = false;
  }
  return homeStudios;
}

/* The whole directory in one call: it is small, it is readable by any signed-in dancer, and every
 * screen that shows a studio needs the names anyway. Sorted here rather than in the query, because
 * Postgres orders uppercase before lowercase and the dropdown should read like a phone book. */
async function refreshStudios() {
  studios = [];
  studiosReady = true;
  if (!me) return studios;
  try {
    const rows = must(await supabase.from('studios').select('*'));
    studios = rows.map(toStudio).sort(byStudioName);
    /* PostgREST simply omits a column that does not exist, so one row answers whether the file has
     * been run. An empty directory has no page to draw yet; the next addStudio catches up. */
    studioInstagramReady = rows.length ? Object.hasOwn(rows[0], 'instagram') : true;
  } catch {
    /* Like the social layer and the levels: the rest of the app carries on without it. */
    studiosReady = false;
  }
  return studios;
}

const byStudioName = (a, b) => studioLabel(a).localeCompare(studioLabel(b), undefined, { sensitivity: 'base' });

/* Adds a studio, or hands back the one that is already in the list.
 *
 * The second half matters: studios.sql has a unique index on the name and city, so adding the same
 * studio twice would fail, and "that already exists" is a mistake the dancer cannot see - the list
 * is long. Matching here means the button does the obvious thing instead of reporting an error. */
export async function addStudio({ name, city } = {}) {
  requireUser();
  const cleanName = String(name ?? '').trim().slice(0, 80);
  const cleanCity = String(city ?? '').trim().slice(0, 80) || null;
  if (cleanName.length < 2) throw new Error('Give the studio a name of at least two characters.');

  const same = (a, b) => (a ?? '').toLowerCase() === (b ?? '').toLowerCase();
  const existing = studios.find((s) => same(s.name, cleanName) && same(s.city, cleanCity));
  if (existing) return existing;

  let row;
  try {
    row = must(await supabase.from('studios').insert({ name: cleanName, city: cleanCity }).select().single());
  } catch (err) {
    /* Lost a race with another dancer adding the same one: fetch it rather than failing. */
    if (/duplicate key|unique/i.test(err.message)) {
      await refreshStudios();
      const now = studios.find((s) => same(s.name, cleanName) && same(s.city, cleanCity));
      if (now) return now;
    }
    throw new Error(explainStudios(err.message));
  }

  const studio = toStudio(row);
  studios = [...studios, studio].sort(byStudioName);
  if (!Object.hasOwn(row, 'instagram')) studioInstagramReady = false;
  return studio;
}

/* An admin correcting a studio's name or city. Allowed by the studios_admin_update policy in
 * supabase/admins.sql; anybody else is told to use Request edit instead. */
export async function updateStudio(id, { name, city } = {}) {
  requireUser();
  const cleanName = String(name ?? '').trim().slice(0, 80);
  const cleanCity = String(city ?? '').trim().slice(0, 80) || null;
  if (cleanName.length < 2) throw new Error('Give the studio a name of at least two characters.');
  let row;
  try {
    row = must(await supabase.from('studios').update({ name: cleanName, city: cleanCity })
      .eq('id', id).select().maybeSingle());
  } catch (err) {
    if (/duplicate key|unique/i.test(err.message)) throw new Error('There is already a studio with that name in that city.');
    throw new Error(explainStudios(err.message));
  }
  if (!row) throw new Error('Only an admin can change a studio. Run supabase/admins.sql if you are one and this still appears.');
  const studio = toStudio(row);
  studios = studios.map((s) => (s.id === id ? { ...s, ...studio } : s)).sort(byStudioName);
  return studio;
}

/* Sets, changes or clears the one Instagram handle on a studio. The write is a function rather than
 * an UPDATE on the table because the column grant is table-wide: this way any member can change the
 * handle without being able to rename the studio or move it to another town.
 *
 * `readInstagram` returns null for an empty box, which is the clear instruction. */
export async function setStudioInstagram(studioId, value) {
  requireUser();
  if (!studioId || !studioById(studioId)) throw new Error('That studio is not in the list.');
  const handle = readInstagram(value);

  let saved;
  try {
    saved = must(await supabase.rpc('set_studio_instagram', { p_studio: studioId, p_handle: handle }));
  } catch (err) {
    throw new Error(/does not exist|schema cache|permission denied|could not find/i.test(err.message)
      ? STUDIO_INSTAGRAM_HINT : err.message);
  }

  studioInstagramReady = true;
  const studio = studioById(studioId);
  if (studio) studio.instagram = saved ?? null;
  return studio?.instagram ?? null;
}

/* Everyone who has listed this studio - the answer to "who else trains here". The list is the join
 * table, so a dancer who trains at two places is in two of these; row level security decides which
 * profiles this dancer may read, the same way it does everywhere else. */
export async function membersAtStudio(studioId) {
  requireUser();
  if (!studioId) return [];
  /* Before supabase/home-studios.sql has been run there is no list table, and the answer comes out
   * of the profiles table instead: whoever named this studio as theirs. One place each, which is
   * what the app could hold then. */
  if (!homeStudiosReady) {
    const rows = must(await supabase.from('profiles').select('*')
      .eq('home_studio_id', studioId).order('username'));
    return rows.map(remember);
  }
  try {
    const rows = must(await supabase.from('profile_studios').select('profiles(*)').eq('studio_id', studioId));
    return rows.map((r) => r.profiles).filter(Boolean).map(remember)
      .sort((a, b) => a.username.localeCompare(b.username));
  } catch (err) {
    throw new Error(explainHomeStudios(err.message));
  }
}

/* Writes a dancer's whole ordered list of studios: the rows left in it are inserted or renumbered,
 * the ones that fell out of it are removed. Written in one call rather than as an add-or-remove per
 * button because that is what makes the editor's single Save honest - what you see in the list is
 * what is written, order included, and there is no in-between state where half of it has landed.
 *
 * An empty list is a real answer ("I would rather not say where I train"), which is why the caller
 * passes an array and this never treats it as "nothing changed". */
export async function replaceHomeStudios(userId, ids) {
  requireUser();
  if (!userId) throw new Error('That dancer is not available.');
  const wanted = [...new Set(ids.filter(Boolean))];
  for (const id of wanted) {
    if (!studioById(id)) throw new Error('That studio is not in the list.');
  }
  try {
    if (!wanted.length) {
      must(await supabase.from('profile_studios').delete().eq('user_id', userId));
    } else {
      /* Off the list, in one statement; what is left is renumbered below with the new order. An
       * empty list has to be its own case rather than `not in ()`, because a list of nobody is not a
       * filter SQL can express as "not in nothing" - it would match no rows and quietly keep them. */
      must(await supabase.from('profile_studios').delete().eq('user_id', userId)
        .not('studio_id', 'in', `(${wanted.join(',')})`));
      must(await supabase.from('profile_studios')
        .upsert(wanted.map((studioId, i) => ({ user_id: userId, studio_id: studioId, position: i })),
          { onConflict: 'user_id,studio_id' }));
    }
  } catch (err) {
    throw new Error(explainHomeStudios(err.message));
  }
  homeStudios.set(userId, wanted);
  return wanted;
}

/* ---------- the handle on a profile ---------- */

/* A dancer has one handle and it is a column on their profile. Studio handles are a column on the
 * studio now (supabase/studio-instagram.sql) and are checked in the studios section below; this
 * flag only says whether a profile save can send `instagram` at all. */
let instagramReady = true;

/* True once supabase/instagram.sql has been run. */
export const instagramEnabled = () => instagramReady;

/* Named separately from the studios hint because the two files are two problems: a missing
 * profile_studios table is home-studios.sql, and anything else about studios is studios.sql. */
const explainHomeStudios = (message) =>
  (/profile_studios/i.test(message) ? HOME_STUDIOS_HINT : explainStudios(message));

/* One probe is enough: asking for a column that is not there is the error this flag reports. */
async function refreshInstagram() {
  instagramReady = true;
  if (!me) return;
  try {
    must(await supabase.from('profiles').select('instagram').limit(1));
  } catch {
    instagramReady = false;
  }
}

/* ---------- the community feed ---------- */

/* Every recent update in one list, moves and uploads together, newest first.
 *
 * The two live in different tables, so this is two queries and a merge rather than one clever
 * query - but the merge belongs here rather than in the view, because the ordering is the whole
 * point of a feed and it should not depend on which screen is drawing it. `kind` says which of the
 * two shapes the item carries. */
/* Goal and achieved events written by the database triggers. */
export async function feedEvents(limit = 24) {
  requireUser();
  const rows = must(await supabase.from('activity').select('*')
    .order('created_at', { ascending: false }).limit(limit));
  if (!rows.length) return [];
  const owners = await loadProfiles([...new Set(rows.map((r) => r.user_id))]);
  const names = new Map();
  const moveIds = [...new Set(rows.map((r) => r.move_id))];
  for (const m of must(await supabase.from('moves').select('id, name').in('id', moveIds))) {
    names.set(m.id, m.name);
  }
  return rows
    .map((r) => ({ kind: 'event', id: r.id, at: r.created_at, owner: owners.get(r.user_id),
      event: r.kind, moveId: r.move_id, moveName: names.get(r.move_id) }))
    .filter((e) => e.owner && e.moveName);
}

export async function feedActivity({ moves: moveLimit = 24, media: mediaLimit = 24 } = {}) {
  requireUser();
  const [moveRows, mediaRows, eventRows] = await Promise.all([
    feedMoves(moveLimit), feedMedia(mediaLimit), feedEvents(),
  ]);
  return [
    ...moveRows.map((m) => ({ kind: 'move', id: m.id, at: m.updatedAt, owner: m.owner, move: m })),
    ...mediaRows.map((m) => ({ kind: 'media', id: m.id, at: m.createdAt, owner: m.owner, media: m })),
    ...eventRows,
  ].sort((a, b) => new Date(b.at) - new Date(a.at));
}

/* ---------- export ---------- */

/* ---------- journal (private: the policies only let a dancer read their own entries) ---------- */

const JOURNAL_HINT = 'Journal photos and videos are not switched on for this project yet: run supabase/journal.sql in the Supabase SQL editor, then reload.';
const toJournal = (r) => ({ id: r.id, date: r.entry_date, body: r.body, createdAt: r.created_at });
const toJournalMedia = (r) => ({
  id: r.id, entryId: r.journal_entry_id, ownerId: r.owner_id, path: r.storage_path,
  kind: r.kind, mime: r.mime_type, size: r.size_bytes, createdAt: r.created_at,
});

/* Newest day first, then the most recent write first within a day. Text entries still open when the
 * media table is missing; only the photos that go with them need supabase/journal.sql. */
export async function listJournal(limit = 60) {
  const user = requireUser();
  const rows = must(await supabase.from('journal_entries').select('*').eq('user_id', user.id)
    .order('entry_date', { ascending: false }).order('created_at', { ascending: false }).limit(limit));
  const entries = rows.map(toJournal);
  if (!entries.length) return entries;

  let mediaRows = [];
  try {
    mediaRows = must(await supabase.from('journal_media').select('*')
      .in('journal_entry_id', entries.map((e) => e.id)));
  } catch {
    return entries;
  }
  if (!mediaRows.length) return entries.map((e) => ({ ...e, media: [] }));

  const { data: signed } = await supabase.storage.from(JOURNAL_BUCKET)
    .createSignedUrls(mediaRows.map((r) => r.storage_path), 3600);
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
  const byEntry = new Map();
  for (const r of mediaRows) {
    byEntry.set(r.journal_entry_id, [
      ...(byEntry.get(r.journal_entry_id) ?? []),
      { ...toJournalMedia(r), url: urls.get(r.storage_path) ?? '' },
    ]);
  }
  return entries.map((e) => ({ ...e, media: byEntry.get(e.id) ?? [] }));
}

/* A journal day is the dancer's own local day, YYYY-MM-DD: today or any day before it. A day that
 * has not happened yet is refused here as well as in the picker, so a typed date cannot slip past. */
const pad = (n) => String(n).padStart(2, '0');
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
function journalDay(date) {
  const value = String(date ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) throw new Error('That date is not valid.');
  if (value > localToday()) throw new Error('Journal entries can be dated today or earlier.');
  return value;
}
function journalText(body) {
  const text = String(body ?? '').trim();
  if (!text) throw new Error('Write what you worked on first.');
  if (text.length > 2000) throw new Error('Keep the entry under 2000 characters.');
  return text;
}

/* `date` is the dancer's own local day, YYYY-MM-DD, so the entry lands on the day they see. */
/* An entry may be a photo or a clip with nothing written: `withMedia` lets the text be empty then. */
export async function addJournalEntry({ date, body, withMedia = false } = {}) {
  const user = requireUser();
  const text = withMedia && !String(body ?? '').trim() ? '' : journalText(body);
  const day = journalDay(date);
  return toJournal(must(await supabase.from('journal_entries')
    .insert({ user_id: user.id, entry_date: day, body: text }).select().single()));
}

/* Change the day an entry is filed under, what it says, or both. The update policy in
 * supabase/journal.sql only lets a dancer change their own entries. */
export async function updateJournalEntry(id, { date, body } = {}) {
  requireUser();
  const row = {};
  if (date !== undefined) row.entry_date = journalDay(date);
  if (body !== undefined) row.body = journalText(body);
  if (!Object.keys(row).length) throw new Error('Nothing to change.');
  const saved = must(await supabase.from('journal_entries').update(row).eq('id', id).select().maybeSingle());
  if (!saved) throw new Error('That journal entry is missing.');
  return toJournal(saved);
}

/* One photo or video for one of my entries. The storage path starts with my id, which is the whole
 * of the bucket's ownership rule. */
export async function uploadJournalMedia(file, entryId) {
  const user = requireUser();
  if (!file) throw new Error('Pick a photo or a video first.');
  if (!entryId) throw new Error('That journal entry is missing.');
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`${file.name || 'That file'} is ${(file.size / 1048576).toFixed(1)} MB. Keep uploads under ${Math.round(MAX_UPLOAD_BYTES / 1048576)} MB.`);
  }
  const kind = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'photo' : null;
  if (!kind) throw new Error('Only photos and videos can be added to a journal entry.');

  const ext = (file.name.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5)
    || (kind === 'photo' ? 'jpg' : 'mp4');
  const path = `${user.id}/${uuid()}.${ext}`;

  const { error } = await supabase.storage.from(JOURNAL_BUCKET).upload(path, file, { upsert: false });
  if (error) throw new Error(/bucket/i.test(error.message) ? JOURNAL_HINT : error.message);

  try {
    const row = must(await supabase.from('journal_media').insert({
      journal_entry_id: entryId,
      owner_id: user.id,
      storage_path: path,
      kind,
      mime_type: file.type || null,
      size_bytes: file.size,
    }).select().single());
    return toJournalMedia(row);
  } catch (err) {
    await supabase.storage.from(JOURNAL_BUCKET).remove([path]);
    throw /does not exist|schema cache|permission denied/i.test(err.message)
      ? new Error(JOURNAL_HINT) : err;
  }
}

export async function deleteJournalEntry(id) {
  requireUser();
  let paths = [];
  try {
    const rows = must(await supabase.from('journal_media').select('storage_path')
      .eq('journal_entry_id', id));
    paths = rows.map((r) => r.storage_path);
  } catch { /* the entry may predate journal.sql and have no media at all */ }

  must(await supabase.from('journal_entries').delete().eq('id', id));
  if (paths.length) {
    try { await supabase.storage.from(JOURNAL_BUCKET).remove(paths); }
    catch { /* the rows are gone; a leftover object is not worth failing the delete */ }
  }
}

export async function exportMine() {
  requireUser();
  const rows = must(await supabase.from('moves')
    .select('*, dictionary_entries(name), move_categories(categories(name))')
    .eq('user_id', me.id).order('name'));
  return {
    app: 'myPoleMagazine',
    exportedAt: now(),
    username: me.username,
    moves: rows.map((r) => ({
      name: r.name, status: r.status, difficulty: r.difficulty,
      entries: r.entries, exits: r.exits, combos: r.combos, notes: r.notes,
      collections: (r.move_categories ?? []).map((c) => c.categories?.name).filter(Boolean),
      dictionaryEntry: r.dictionary_entries?.name ?? null,
      achievedAt: r.achieved_at,
    })),
  };
}

/* ---------- support ---------- */

/* Where a support message goes and how it is sent. The sending itself lives in the `support` Edge
 * Function - supabase/functions/support/index.ts - because the email provider's API key is a secret
 * and a browser can never be trusted with one. That function is deployed without a JWT check, since
 * the people who most need to write in are the ones who cannot log in.
 *
 * The address the mail lands on is decided there, not here, so it is not sitting in a public file. */

const SUPPORT_NOT_READY = 'Support is not switched on for this project yet. Deploy the support '
  + 'function (supabase/functions/support/index.ts) and give it a RESEND_API_KEY secret - the file '
  + 'says how, in its first comment block.';

/* The inbox the Edge Function writes into: the message itself, whether the email reached anybody,
 * and whether an admin has dealt with it. Only an admin may read it (support.sql says so), so this
 * is asked for from one screen - the one behind the Account page - and nowhere else. */
let supportReady = true;       // false once the table turns out to be missing
const SUPPORT_INBOX_HINT = 'The support inbox is not switched on for this project yet: run supabase/support.sql in the Supabase SQL editor, then reload.';
const explainSupport = (message) =>
  (/does not exist|schema cache|permission denied|could not find/i.test(message) ? SUPPORT_INBOX_HINT : message);

export const supportInboxEnabled = () => supportReady;

const toSupportMessage = (r) => ({
  id: r.id, name: r.name ?? '', email: r.email, subject: r.subject ?? '', message: r.message,
  username: r.username ?? null,
  emailed: !!r.emailed, emailError: r.email_error ?? '', handled: !!r.handled,
  createdAt: r.created_at,
});

/* Newest first, and capped: an unbounded list is a screen that gets slower every month. */
export async function listSupportMessages() {
  requireUser();
  try {
    const rows = must(await supabase.from('support_messages').select('*')
      .order('created_at', { ascending: false }).limit(200));
    supportReady = true;
    return rows.map(toSupportMessage);
  } catch (err) {
    supportReady = false;
    throw new Error(explainSupport(err.message));
  }
}

/* Marking a message handled. The row comes back, so a policy that quietly matched nothing is not
 * reported as a success. */
export async function setSupportMessageHandled(id, handled) {
  requireUser();
  let rows;
  try {
    rows = must(await supabase.from('support_messages')
      .update({ handled: !!handled }).eq('id', id).select());
  } catch (err) {
    throw new Error(explainSupport(err.message));
  }
  if (!rows.length) throw new Error('That message could not be updated. Only an admin can change it.');
  return toSupportMessage(rows[0]);
}

export async function sendSupportMessage({ name, email, subject, message, website }) {
  const from = String(email ?? '').trim();
  const body = {
    name: String(name ?? '').trim().slice(0, 80),
    email: from,
    subject: String(subject ?? '').trim().slice(0, 120),
    message: String(message ?? '').trim().slice(0, 4000),
    /* The honeypot: hidden from people, filled in by any bot that fills every box it finds. The
     * function answers 200 and throws the message away, so the bot has nothing to tune against. */
    website: String(website ?? '').trim().slice(0, 100),
    /* Who it came from, so a reply can still be tied to an account if the address has a typo in it. */
    username: me?.username ?? null,
  };

  /* Checked here as well as in the function: a round trip to be told the obvious is a poor trade. */
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(from)) throw new Error('That email address does not look right.');
  if (body.message.length < 1) throw new Error('Please add a little more detail so we can help.');

  const { data, error } = await supabase.functions.invoke('support', { body });
  /* The function answers with a receipt - { ok, stored, emailed, note } - because the two halves can
   * fail separately: a message can be saved and never emailed, and the dancer is owed the truth about
   * which happened rather than the same thank-you either way. */
  if (!error) return data ?? { ok: true, stored: true, emailed: true };

  /* The function answers with { error } for the failures it understands. A function that was never
   * deployed answers 404 with nothing usable, and that is a setup problem rather than something the
   * dancer did - so it names the file to deploy, the way the rest of the app names its SQL. */
  let detail = '';
  try { detail = (await error.context?.json())?.error ?? ''; } catch { detail = ''; }
  if (detail) throw new Error(detail);
  throw new Error(SUPPORT_NOT_READY);
}
/* ---------- notepads: Warm-up and Conditioning (private, one note per dancer per kind) ----------
 *
 * Two standing notes a dancer reads before or while training and edits in place: the warm-up routine
 * and the conditioning plan with its numbers. supabase/notepads.sql makes the table, with owner-only
 * policies like the journal's. Until it has been run the table is missing, and the error carries
 * `setup: true` so the drawer can show the setup hint instead of a text box. */
export const NOTEPAD_KINDS = ['warmup', 'conditioning'];
export const NOTEPAD_MAX = 20000;
export const NOTEPADS_HINT = 'Notepads are not switched on for this project yet: run supabase/notepads.sql once in the Supabase SQL editor, then reload.';
const missingNotepads = (message) =>
  /notepads|does not exist|schema cache|could not find|permission denied/i.test(message ?? '');

function notepadError(error) {
  const setup = missingNotepads(error?.message);
  const err = new Error(setup ? NOTEPADS_HINT : error?.message ?? 'Something went wrong.');
  if (setup) err.setup = true;
  return err;
}

function notepadKind(kind) {
  if (!NOTEPAD_KINDS.includes(kind)) throw new Error('That notepad does not exist.');
  return kind;
}

/* The saved note, or null when nothing has been saved for this kind yet. Newest first, so a project
 * that somehow holds two rows still shows the latest one. */
export async function getNotepad(kind) {
  const user = requireUser();
  const { data, error } = await supabase.from('notepads').select('kind, body, updated_at')
    .eq('user_id', user.id).eq('kind', notepadKind(kind))
    .order('updated_at', { ascending: false }).limit(1).maybeSingle();
  if (error) throw notepadError(error);
  return data ? { body: data.body ?? '', updatedAt: data.updated_at } : null;
}

/* One row per (dancer, kind): an upsert on that pair, which stamps updated_at itself. Line breaks are
 * kept exactly as typed. */
export async function saveNotepad(kind, body) {
  const user = requireUser();
  const text = String(body ?? '');
  if (text.length > NOTEPAD_MAX) throw new Error('This notepad is full: shorten or delete a box.');
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('notepads')
    .upsert({ user_id: user.id, kind: notepadKind(kind), body: text, updated_at: now }, { onConflict: 'user_id,kind' })
    .select('updated_at').single();
  /* The 5,000-character limit of the first notepads.sql: re-running the file lifts it to 20,000. */
  if (error && /notepads_body_len/.test(error.message ?? '')) throw new Error('This notepad is full for now: re-run supabase/notepads.sql to make room for more boxes.');
  if (error) throw notepadError(error);
  return { updatedAt: data?.updated_at ?? now };
}
