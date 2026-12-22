# glucose-reports Specification

## Purpose

Turns a patient's glucose records into understandable daily and monthly summaries that support quick review without exposing data from other users.

## Requirements

### Requirement: Daily report
The system SHALL provide a report for a selected date containing the highest, lowest, average rounded to one decimal place, and number of that user's readings, plus each reading and its slot.

#### Scenario: Daily report with readings
- **WHEN** an authenticated user selects a date with readings
- **THEN** the system returns the date, summary metrics, count, and every reading for that date with its slot

#### Scenario: Empty daily report
- **WHEN** an authenticated user selects a date with no readings
- **THEN** the system returns zero-count metrics and a friendly empty-state indication

### Requirement: Month-to-date report
The system SHALL provide a report from the first day of the selected date's calendar month through the selected date, inclusive, using only the authenticated user's readings.

#### Scenario: Month-to-date report
- **WHEN** a user selects 15 October 2026
- **THEN** the report range is 1 October 2026 through 15 October 2026 and its metrics are calculated from readings in that inclusive range

#### Scenario: Empty month-to-date report
- **WHEN** the selected month-to-date range has no readings
- **THEN** the system returns a friendly empty-state indication instead of failing

### Requirement: Previous-month report
The system SHALL provide a report for the entire calendar month immediately before the selected date's month.

#### Scenario: Previous-month report
- **WHEN** a user selects 15 October 2026
- **THEN** the report range is 1 September 2026 through 30 September 2026 and its metrics are calculated from readings in that inclusive range

#### Scenario: January previous month
- **WHEN** a user selects a date in January
- **THEN** the previous-month range is the complete December of the preceding year

### Requirement: Report isolation
The system SHALL calculate all report metrics only from readings owned by the authenticated user.

#### Scenario: Other user's reading exists in range
- **WHEN** another user's reading falls within the selected report range
- **THEN** it is excluded from the requesting user's metrics, count, and details
