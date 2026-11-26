# Architecture diagram

- `pdl-architecture.mmd` is the source. It's Mermaid, so GitHub draws it right in the browser and the diagram lives in plain text next to the code it describes.
- `pdl-architecture.png` and `pdl-architecture.svg` are exports for the report and slides.

Colors come from the PDL Felt Board palette (mustard, pigeon slate, beak peach, espresso) and the labels are set in Atkinson Hyperlegible, the same reading font the app uses.

To re-export after an edit, paste the `.mmd` into https://mermaid.live and download PNG and SVG, or use the Mermaid CLI: `npx @mermaid-js/mermaid-cli -i pdl-architecture.mmd -o pdl-architecture.png -s 2`.

```mermaid
%% Project Digital Literacy: system architecture (capstone version)
%% Edit this file, then re-export the PNG and SVG. See design/architecture/README.md.
flowchart TB
    learner(["Learner in a web browser<br/>keyboard, mouse or touch"])
    admin(["Content admin<br/>signs in to edit lessons"])

    subgraph browser["Browser: React + Vite app"]
        direction LR
        lessonsUI["Lesson pages<br/>Stop, Check, Verify"]
        triviaUI["Trivia game<br/>nostalgia board + surprise scam texts"]
        chatUI["Chat helper<br/>AI notice shown first"]
    end

    subgraph server["Server: FastAPI"]
        direction TB
        routes["Routes<br/>/lessons · /trivia · /chat · /progress · /admin<br/>Pydantic checks every request"]
        subgraph services["Services"]
            direction LR
            lessonSvc["lesson_service"]
            triviaSvc["trivia_game<br/>board, scam texts, scoring"]
            progressSvc["progress_service<br/>anonymous only"]
            chatSvc["chat_helper<br/>answers from lesson content only<br/>rate limited"]
        end
        data["Data access<br/>SQLAlchemy, parameterized queries"]
        fallback["Prewritten safety answers<br/>used if the AI is down or out of credit"]
    end

    db[("SQLite database<br/>lessons · scenarios<br/>board · scam texts · questions<br/>sessions · progress")]
    openai["OpenAI API<br/>the only outside service<br/>hard spend limit"]
    env["Secrets in .env<br/>never committed"]

    learner --> browser
    admin -->|"admin sign-in"| routes
    browser -->|"JSON over HTTPS"| routes
    routes --> lessonSvc & triviaSvc & progressSvc & chatSvc
    lessonSvc & triviaSvc & progressSvc --> data
    chatSvc -->|"reads reviewed lesson text"| data
    data --> db
    chatSvc -->|"question + lesson excerpts"| openai
    chatSvc -.->|"if OpenAI fails"| fallback
    env -.-> chatSvc

    classDef person fill:#efcf7e,stroke:#2b1b14,color:#2b1b14,stroke-width:2px
    classDef ui fill:#fbeedd,stroke:#4e7f9e,color:#2b1b14,stroke-width:2px
    classDef svc fill:#ffffff,stroke:#4e7f9e,color:#2b1b14,stroke-width:2px
    classDef store fill:#4e7f9e,stroke:#2b1b14,color:#ffffff,stroke-width:2px
    classDef outside fill:#f3b28c,stroke:#2b1b14,color:#2b1b14,stroke-width:2px
    classDef quiet fill:#f6f1e8,stroke:#8a7a6d,color:#2b1b14,stroke-dasharray:4 3
    class learner,admin person
    class lessonsUI,triviaUI,chatUI ui
    class routes,lessonSvc,triviaSvc,progressSvc,chatSvc,data svc
    class db store
    class openai outside
    class fallback,env quiet
```
