# user-auth Specification

## Purpose

Provides secure account access and a strict ownership boundary so each patient can use Sweety while only accessing their own glucose data.

## Requirements

### Requirement: User registration
The system SHALL allow a person to register with a name, unique email address, and password, and SHALL never persist the plaintext password.

#### Scenario: Successful registration
- **WHEN** a person submits a valid name, unused email, and password
- **THEN** the system creates the account with a password hash and returns a success response without exposing the password or hash

#### Scenario: Duplicate email
- **WHEN** a person submits an email already associated with an account
- **THEN** the system rejects registration with a clear conflict error

### Requirement: User login
The system SHALL authenticate a registered user using their email and password and issue an authenticated session token on success.

#### Scenario: Successful login
- **WHEN** a user submits valid credentials
- **THEN** the system returns an authentication token and safe user identity details

#### Scenario: Invalid credentials
- **WHEN** a user submits an unknown email or incorrect password
- **THEN** the system rejects the request without revealing which credential was incorrect

### Requirement: Protected ownership boundary
The system SHALL require authentication for reading and report operations and SHALL scope every returned or changed reading to the authenticated user.

#### Scenario: Unauthenticated protected request
- **WHEN** a client requests protected data without a valid token
- **THEN** the system returns an unauthorized error and no user data

#### Scenario: Cross-user access attempt
- **WHEN** an authenticated user attempts to read or change another user's reading
- **THEN** the system denies the operation and does not disclose the other user's data
