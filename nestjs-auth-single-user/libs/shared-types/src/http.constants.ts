/** Header carrying the CSRF token echoed back by web clients on mutating requests. */
export const CSRF_HEADER = 'x-csrf-token';

/** Header a client sends to declare its auth mode (web = cookies, mobile = bearer tokens). */
export const CLIENT_TYPE_HEADER = 'x-client-type';
