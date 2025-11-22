import { createContext } from "react";

/**
 * @typedef {Object} AuthContextValue
 * @property {string|null} token
 * @property {object|null} profile
 * @property {string[]} perms
 * @property {(args: {token:string, admin:object}) => void} login
 * @property {() => void} logout
 * @property {(p:string) => boolean} hasPerm
 * @property {(arr:string[]) => boolean} canAll
 * @property {(arr:string[]) => boolean} canAny
 */

/** @type {import('react').Context<AuthContextValue|null>} */
const AuthCtx = createContext(null);

export default AuthCtx;
