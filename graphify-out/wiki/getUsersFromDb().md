# getUsersFromDb()

> God node · 8 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\db.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/lib/db.ts#L312)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as getUsersFromDb()
    participant P1 as POST()
    participant P2 as PUT()
    participant P3 as getEventsFromDb()
    participant P4 as saveEventToDb()
    participant P5 as saveUserToDb()
    participant P6 as DELETE()
    participant P7 as GET()
    participant P8 as deleteAnnouncementFromDb()
    participant P9 as deleteEventFromDb()
    participant P10 as deleteUserFromDb()
    participant P11 as now
    participant P12 as getTeamsFromDb()
    participant P13 as saveTeamToDb()
    participant P14 as saveAnnouncementToDb()
    participant P15 as setOfflineDeskPasswordInDb()
    participant P16 as verifyAdminAuth()
    participant P17 as savePaymentSettingsToDb()
    participant P18 as getOfflineDeskPasswordFromDb()
    participant P19 as saveSmtpSettingsToDb()
    participant P20 as getSmtpSettingsFromDb()
    participant P21 as removePlayerFromTeamInDb()
    participant P22 as addPlayerToTeamInDb()
    participant P23 as getTransporter()
    participant P24 as sendWelcomeEmail()
    participant P25 as saveToLoginRegistrations()
    participant P26 as sanitizeInput()
    participant P27 as updateEventPaymentInSupabase()
    participant P28 as readDb()
    participant P29 as setCache()
    participant P30 as syncLocalDbToSupabase()
    participant P31 as getUserProfileFromDb()
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P2: calls
    P2-->>- P1: return
    P2->>+ P1: calls
    P1-->>- P2: return
    P2->>+ P0: calls
    P0-->>- P2: return
    P2->>+ P3: calls
    P3-->>- P2: return
    P2->>+ P4: calls
    P4-->>- P2: return
    P2->>+ P5: calls
    P5-->>- P2: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P6: calls
    P6-->>- P1: return
    P6->>+ P1: calls
    P1-->>- P6: return
    P6->>+ P7: calls
    P7-->>- P6: return
    P6->>+ P8: calls
    P8-->>- P6: return
    P6->>+ P9: calls
    P9-->>- P6: return
    P6->>+ P10: calls
    P10-->>- P6: return
    P1->>+ P11: calls
    P11-->>- P1: return
    P1->>+ P12: calls
    P12-->>- P1: return
    P1->>+ P13: calls
    P13-->>- P1: return
    P1->>+ P4: calls
    P4-->>- P1: return
    P1->>+ P5: calls
    P5-->>- P1: return
    P1->>+ P3: calls
    P3-->>- P1: return
    P1->>+ P14: calls
    P14-->>- P1: return
    P1->>+ P15: calls
    P15-->>- P1: return
    P1->>+ P16: calls
    P16-->>- P1: return
    P1->>+ P17: calls
    P17-->>- P1: return
    P1->>+ P18: calls
    P18-->>- P1: return
    P1->>+ P19: calls
    P19-->>- P1: return
    P1->>+ P20: calls
    P20-->>- P1: return
    P1->>+ P21: calls
    P21-->>- P1: return
    P1->>+ P22: calls
    P22-->>- P1: return
    P1->>+ P23: calls
    P23-->>- P1: return
    P1->>+ P24: calls
    P24-->>- P1: return
    P1->>+ P25: calls
    P25-->>- P1: return
    P1->>+ P26: calls
    P26-->>- P1: return
    P1->>+ P27: calls
    P27-->>- P1: return
    P0->>+ P7: calls
    P7-->>- P0: return
    P0->>+ P28: calls
    P28-->>- P0: return
    P0->>+ P29: calls
    P29-->>- P0: return
    P0->>+ P2: calls
    P2-->>- P0: return
    P0->>+ P30: calls
    P30-->>- P0: return
    P0->>+ P31: calls
    P31-->>- P0: return
```

## Connections by Relation

### calls
- [[POST()]] `INFERRED`
- [[GET()]] `INFERRED`
- [[readDb()]] `EXTRACTED`
- [[setCache()]] `INFERRED`
- [[PUT()]] `INFERRED`
- [[syncLocalDbToSupabase()]] `EXTRACTED`
- [[getUserProfileFromDb()]] `EXTRACTED`

### contains
- [[db.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*