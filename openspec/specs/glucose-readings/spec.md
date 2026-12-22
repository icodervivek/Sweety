# glucose-readings Specification

## Purpose

Provides patients with a dependable record of up to four daily blood glucose measurements, organized by date and clinically familiar time slot.

## Requirements

### Requirement: Reading fields and slots
Each reading SHALL contain a calendar date, one supported slot, and a whole-number glucose value in mg/dl. Supported slots SHALL be Morning (fasting), After breakfast, After lunch, and After dinner.

#### Scenario: Valid reading
- **WHEN** an authenticated user submits a supported slot, a non-future date, and a whole-number value from 40 through 600
- **THEN** the system stores the reading for that user and returns the saved record

#### Scenario: Missing value
- **WHEN** a user submits a reading without a glucose value
- **THEN** the system rejects it with the message "Please enter a glucose value."

#### Scenario: Invalid value
- **WHEN** a user submits a value that is not a whole number or is outside 40 through 600 mg/dl
- **THEN** the system rejects it with the message "Value must be between 40 and 600 mg/dl."

#### Scenario: Future date
- **WHEN** a user submits a date later than the current calendar date
- **THEN** the system rejects it with the message "Date cannot be in the future."

### Requirement: Daily slot limits
The system SHALL allow at most one reading for each slot on a date and at most four readings for a date per user.

#### Scenario: Duplicate slot
- **WHEN** a user submits a second reading for the same date and slot
- **THEN** the system rejects it with a message identifying the slot, such as "You already have an After lunch reading for this date."

#### Scenario: Fifth daily reading
- **WHEN** a user already has four readings for a date and submits another slot
- **THEN** the system rejects it with the message "You can add only 4 readings per day."

### Requirement: Reading CRUD
Authenticated users SHALL be able to list, add, edit, and delete their own readings.

#### Scenario: List own readings
- **WHEN** a user requests readings for a date or date range
- **THEN** the system returns only that user's matching readings, ordered by date and slot time

#### Scenario: Edit own reading
- **WHEN** a user updates one of their readings with valid fields and limits remain satisfied
- **THEN** the system saves the updated record and returns it

#### Scenario: Delete own reading
- **WHEN** a user deletes one of their readings
- **THEN** the system removes it and confirms the deletion

#### Scenario: Missing reading
- **WHEN** a user requests, edits, or deletes a reading that does not belong to them or does not exist
- **THEN** the system returns a not-found response without disclosing whether another user's record exists
