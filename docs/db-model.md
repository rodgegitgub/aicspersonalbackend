# AICS Database Model

```mermaid
erDiagram
    Budget ||--o{ AICS_Adding_of_Budget : "has"
    AICS_Adding_of_Budget ||--o{ Distribution : "distributes"

    Budget {
        ObjectId _id
        string type
        number year
    }

    AICS_Adding_of_Budget {
        ObjectId _id
        ObjectId budget_id FK
        number budget_amount
        string budget_description
    }

    Distribution {
        ObjectId _id
        ObjectId budget_id FK
        string distribution_office
        number distribution_amount
    }
```
