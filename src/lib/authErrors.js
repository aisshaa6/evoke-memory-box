// Maps a Supabase AuthError (or a network failure) to an i18n key under auth.errors.
// Supabase returns English-only messages ("Invalid login credentials"), so we never
// show err.message directly: the user always sees the reason in their chosen language.
const CODE_TO_KEY = {
    invalid_credentials: 'invalidCredentials',
    email_not_confirmed: 'emailNotConfirmed',
    user_already_exists: 'userExists',
    email_exists: 'userExists',
    weak_password: 'weakPassword',
    email_address_invalid: 'invalidEmail',
    validation_failed: 'invalidEmail',
    over_request_rate_limit: 'rateLimit',
    over_email_send_rate_limit: 'rateLimit',
    over_sms_send_rate_limit: 'rateLimit',
    signup_disabled: 'signupDisabled',
    email_provider_disabled: 'signupDisabled',
};

// Older Supabase servers send no `code`, so fall back to the message text.
const MESSAGE_PATTERNS = [
    [/invalid login credentials/i, 'invalidCredentials'],
    [/email not confirmed/i, 'emailNotConfirmed'],
    [/already (registered|exists)/i, 'userExists'],
    [/password should be|weak password/i, 'weakPassword'],
    [/invalid.*email|email.*invalid/i, 'invalidEmail'],
    [/rate limit|too many requests/i, 'rateLimit'],
    [/signups? not allowed|signup.*disabled/i, 'signupDisabled'],
    [/failed to fetch|network|load failed/i, 'network'],
];

export function authErrorKey(err) {
    if (!err) return 'unknown';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'network';
    if (err.code && CODE_TO_KEY[err.code]) return CODE_TO_KEY[err.code];
    if (err.status === 429) return 'rateLimit';
    if (err.name === 'AuthRetryableFetchError' || err.status === 0) return 'network';
    const msg = err.message || '';
    for (const [re, key] of MESSAGE_PATTERNS) if (re.test(msg)) return key;
    return 'unknown';
}
