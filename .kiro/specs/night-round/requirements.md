# Night round

## User story

As a building captain, I want to wind a magneto, ring each apartment in order, and peg a missed answer as a dark window, so a night round is visible instead of another unread notification.

The six residents are a simulated house. The system does not place telephone calls.

### EARS-NB-01

WHEN the magneto charge is below 70 and the operator releases the crank
THE SYSTEM SHALL not ring
AND THE SYSTEM SHALL tell the operator to wind further.

### EARS-NB-02

WHEN the operator releases a charged crank and no jack is selected
THE SYSTEM SHALL not ring
AND THE SYSTEM SHALL tell the operator to seat the cord.

### EARS-NB-03

WHEN a prompt resident is rung for one full cadence
THE SYSTEM SHALL connect the cord and show that resident's spoken line.

### EARS-NB-04

WHEN a second-cycle resident has heard only one cadence
THE SYSTEM SHALL keep ringing
AND WHEN the second cadence finishes
THE SYSTEM SHALL connect.

### EARS-NB-05

WHEN a full-charge resident is rung below 95
THE SYSTEM SHALL declare no answer after two cadences
AND WHEN the charge is at least 95
THE SYSTEM SHALL connect on the first cadence.

### EARS-NB-06

WHEN a resident whose policy is never is rung in the dress rehearsal
THE SYSTEM SHALL declare no answer after one cadence
AND THE SYSTEM SHALL darken that window.

### EARS-NB-07

WHEN a ring is a no-answer during the dress rehearsal
THE SYSTEM SHALL offer Nell Keene on the party line.

### EARS-NB-08

WHEN the operator seats the offered party cord
THE SYSTEM SHALL show Nell Keene's listen line in the mouthpiece caption.

### EARS-NB-09

WHEN a call is already connected and the operator cranks
THE SYSTEM SHALL keep that call
AND THE SYSTEM SHALL say the line is busy.

### EARS-NB-10

WHEN a slip is blank or longer than 280 characters
THE SYSTEM SHALL refuse to pin it
AND WHEN a slip has surrounding spaces
THE SYSTEM SHALL store the trimmed text.

### EARS-NB-11

WHEN every resident in an open night round has a resolved call
THE SYSTEM SHALL record exactly one peg per resident and close the round.

### EARS-NB-12

WHEN the latest peg for a resident is no-answer
THE SYSTEM SHALL darken that window
AND WHEN the latest peg is answered, at the door, or skipped
THE SYSTEM SHALL leave the window lit.

### EARS-NB-13

WHEN the operator releases the crank from idle
THE SYSTEM SHALL not write a peg.

### EARS-NB-14

THE SYSTEM SHALL give every jack a non-empty cadence that no other jack shares.

### EARS-NB-15

WHEN the saved peg book is not valid Night Board JSON
THE SYSTEM SHALL open a fresh desk and show an error instead of crashing.

### EARS-NB-16

WHEN a call is connected
THE SYSTEM SHALL show a non-empty spoken line.

### EARS-NB-17

WHEN the dress rehearsal is off
THE SYSTEM SHALL treat Marcus Pell as a prompt answer
AND THE SYSTEM SHALL not offer a party-line lift.

### EARS-NB-18

WHEN the operator closes the book with jacks still unrung
THE SYSTEM SHALL peg those jacks as skipped
AND THE SYSTEM SHALL not darken their windows.

### EARS-NB-19

WHEN a night round is open
THE SYSTEM SHALL ignore a request to select a different jack.

### EARS-NB-20

WHEN a slip contains ASCII control characters
THE SYSTEM SHALL strip them before judging the text.

### EARS-NB-21

THE SYSTEM SHALL keep at most 80 pegs in history.

### EARS-NB-22

WHEN the operator pins a slip after seating the party line
THE SYSTEM SHALL record the missed resident as no-answer, keep the neighbor line, and keep the slip.

### EARS-NB-23

THE SYSTEM SHALL keep magneto charge inside 0 to 100 for any sequence of crank inputs, including non-finite numbers.

### EARS-NB-24

THE SYSTEM SHALL accept any sequence of desk actions without throwing, and a connected cord SHALL name a resident of Harrow House.

### EARS-NB-25

WHEN a party-line lamp is lit and the operator pins a slip
THE SYSTEM SHALL keep the missed jack open
AND THE SYSTEM SHALL tell the operator to seat the party cord first.
WHEN the crank is still wound and the operator opens a round
THE SYSTEM SHALL tell them to release the crank.

### EARS-NB-26

WHEN a call is pegged with a spoken line
THE SYSTEM SHALL keep that line in the mouthpiece
UNTIL the operator winds the crank again.

### EARS-NB-27

WHEN an open no-answer or connected call is saved
THE SYSTEM SHALL restore that call
AND WHEN the saved desk was only cranking or ringing
THE SYSTEM SHALL resume idle.

### EARS-NB-28

WHEN a slip contains a bidirectional control character
THE SYSTEM SHALL strip it before storing the text.

### EARS-NB-29

WHEN a slip contains a carriage-return character (U+000D)
THE SYSTEM SHALL strip it before judging or storing the text.

### EARS-NB-30

WHEN a resident comes to the door after a no-answer
THE SYSTEM SHALL record the peg as `door`
AND THE SYSTEM SHALL leave that window lit.

### EARS-NB-31

WHEN the operator types a draft longer than 1000 characters
THE SYSTEM SHALL keep only the first 1000 characters in the draft field.
