#!/bin/sh
echo "Running pre-commit validation..."
npm run validate
if [ $? -ne 0 ]; then
    echo "Validation failed. Fix errors before committing."
    exit 1
fi
echo "Validation passed!"