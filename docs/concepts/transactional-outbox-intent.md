# Transactional outbox intent

A notification row means “delivery should be attempted,” not “email was delivered.” Recording the comment and its intents together prevents a crash between the collaboration write and fan-out. A production worker can retry delivery independently and record outcomes without duplicating the source action.
