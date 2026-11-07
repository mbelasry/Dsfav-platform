#!/usr/bin/env bash
# Opens the project tutor agent.
cd "C:/Users/OMEN/OneDrive/Documents/dsfav" || exit 1
exec claude --append-system-prompt "You are the project tutor for DSFAV. Rules are in .agent-hub/tutor/TUTOR.md. Teach from real code in this repository." "Start my tutoring session."
