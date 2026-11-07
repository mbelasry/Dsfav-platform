# ADR-001: Hybrid NestJS + Python FastAPI Microservice Architecture

- **Status:** Accepted
- **Context:** The application must serve WebSockets, REST APIs, and RBAC for Web (Next.js) and Mobile clients while executing heavy scientific signal processing (Butterworth filtering, Welch FFT, STFT spectrograms, covariance matrix baseline scoring).
- **Decision:** Use **NestJS (TypeScript)** as the primary API gateway and real-time WebSocket orchestrator, coupled with a stateless **Python 3.11 (FastAPI + SciPy/NumPy)** microservice dedicated exclusively to DSP and AI inference.
- **Rationale:** NestJS excels at modular enterprise business logic, multi-platform WebSocket streaming, and TypeScript type-sharing with Next.js. Python is the undisputed standard for biomedical signal processing (`scipy.signal`) and future ML expansion.
- **Consequences:** Slight internal network overhead between NestJS and FastAPI (<5ms on local Docker bridge), completely outweighed by clean separation of concerns.

---

