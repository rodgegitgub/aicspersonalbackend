# AICS Database Model

```mermaid
erDiagram
    Budget ||--o{ AICS_Detail : "has"
    AICS_Detail ||--o{ Office_Distribution : "distributes"
    Office ||--o{ Office_Distribution : "receives"

    Budget {
        ObjectId _id
        string title
        string type
        number year
    }

    AICS_Detail {
        ObjectId _id
        ObjectId budget_id FK
        string code
        number amount
        string description
    }

    Office {
        ObjectId _id
        string name
    }

    Office_Distribution {
        ObjectId _id
        ObjectId budget_id FK
        ObjectId office_id FK
        number amount
        string description
        string createdAt
    }
```
