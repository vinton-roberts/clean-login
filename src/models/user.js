// This is the application-level user model. Firebase handles authentication, but this gives me a clean place to add roles, statuses, and profile data in later parts.

export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
};

export const USER_STATUS = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
};

// This is the application-level user shape the app can grow around later.
export function createUserModel(overrides = {}) {
  return {
    id: "",
    email: "",
    displayName: "",
    phoneNumber: "",
    photoURL: "",
    role: USER_ROLES.USER,
    status: USER_STATUS.ACTIVE,
    emailVerified: false,
    providerId: "password",
    createdAt: "",
    lastSignInAt: "",
    claims: {},
    ...overrides,
  };
}

// Firebase handles authentication; this mapper normalizes that object into the
// app-specific shape used by the UI.
export function mapFirebaseUserToAppUser(firebaseUser) {
  if (!firebaseUser) {
    return null;
  }

  return createUserModel({
    id: firebaseUser.uid ?? "",
    email: firebaseUser.email ?? "",
    displayName: firebaseUser.displayName ?? "",
    phoneNumber: firebaseUser.phoneNumber ?? "",
    photoURL: firebaseUser.photoURL ?? "",
    emailVerified: Boolean(firebaseUser.emailVerified),
    providerId: firebaseUser.providerData?.[0]?.providerId ?? "password",
    createdAt: firebaseUser.metadata?.creationTime ?? "",
    lastSignInAt: firebaseUser.metadata?.lastSignInTime ?? "",
  });
}

export function hasRole(user, role) {
  return user?.role === role;
}

export function isActiveUser(user) {
  return user?.status === USER_STATUS.ACTIVE;
}
