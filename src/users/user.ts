/**
 * The app's user shape, as the authentication package sees it. The password
 * hash never leaves `UsersRepository`, so it is not part of this type.
 */
export interface User {
  id: number;
  name: string;
  email: string;
}

// Tells `@CurrentUser()`, the guard and the session provider what a user is.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
