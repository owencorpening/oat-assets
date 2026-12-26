#!/bin/bash
# Not in use since October 2025, like addImage.sh, which it starts.
# Native messaging host wrapper for addImage.sh

# Read input from Chrome
read -r input

# Optional logging
echo "$(date): $input" >> /tmp/addImageHost.log

# Launch your existing addImage.sh
/home/owen/bin/addImage.sh
