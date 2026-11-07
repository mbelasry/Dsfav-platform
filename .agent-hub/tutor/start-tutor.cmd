@echo off
rem Opens the project tutor agent.
cd /d "C:/Users/OMEN/OneDrive/Documents/dsfav"
call claude --append-system-prompt "You are the project tutor for DSFAV. Rules are in .agent-hub/tutor/TUTOR.md. Teach from real code in this repository." "Start my tutoring session."
