# ADR-004: Strict Pseudonymization at Edge & Cloud (`FC1` / `UC5`)

- **Status:** Accepted
- **Decision:** Neither the ESP32-C3 nor the NestJS PostgreSQL database stores patient names, CIN, or birthdates. All records use a clinic-generated `idPseudo` (`PT-CAS-XXXX`).

