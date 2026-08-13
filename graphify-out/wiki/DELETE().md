# DELETE()

> God node · 8 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\api\admin\users\route.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/api/admin/users/route.ts#L45)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as DELETE()
    participant P1 as POST()
    participant P2 as PUT()
    participant P3 as getUsersFromDb()
    participant P4 as getEventsFromDb()
    participant P5 as saveEventToDb()
    participant P6 as saveUserToDb()
    participant P7 as GET()
    participant P8 as readDb()
    participant P9 as setCache()
    participant P10 as syncLocalDbToSupabase()
    participant P11 as getUserProfileFromDb()
    participant P12 as now
    participant P13 as getTeamsFromDb()
    participant P14 as saveTeamToDb()
    participant P15 as saveAnnouncementToDb()
    participant P16 as setOfflineDeskPasswordInDb()
    participant P17 as verifyAdminAuth()
    participant P18 as savePaymentSettingsToDb()
    participant P19 as getOfflineDeskPasswordFromDb()
    participant P20 as saveSmtpSettingsToDb()
    participant P21 as getSmtpSettingsFromDb()
    participant P22 as removePlayerFromTeamInDb()
    participant P23 as addPlayerToTeamInDb()
    participant P24 as getTransporter()
    participant P25 as sendWelcomeEmail()
    participant P26 as saveToLoginRegistrations()
    participant P27 as sanitizeInput()
    participant P28 as updateEventPaymentInSupabase()
    participant P29 as deleteAnnouncementFromDb()
    participant P30 as deleteEventFromDb()
    participant P31 as deleteUserFromDb()
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P2: calls
    P2-->>- P1: return
    P2->>+ P1: calls
    P1-->>- P2: return
    P2->>+ P3: calls
    P3-->>- P2: return
    P2->>+ P4: calls
    P4-->>- P2: return
    P2->>+ P5: calls
    P5-->>- P2: return
    P2->>+ P6: calls
    P6-->>- P2: return
    P1->>+ P3: calls
    P3-->>- P1: return
    P3->>+ P1: calls
    P1-->>- P3: return
    P3->>+ P7: calls
    P7-->>- P3: return
    P3->>+ P8: calls
    P8-->>- P3: return
    P3->>+ P9: calls
    P9-->>- P3: return
    P3->>+ P2: calls
    P2-->>- P3: return
    P3->>+ P10: calls
    P10-->>- P3: return
    P3->>+ P11: calls
    P11-->>- P3: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P12: calls
    P12-->>- P1: return
    P1->>+ P13: calls
    P13-->>- P1: return
    P1->>+ P14: calls
    P14-->>- P1: return
    P1->>+ P5: calls
    P5-->>- P1: return
    P1->>+ P6: calls
    P6-->>- P1: return
    P1->>+ P4: calls
    P4-->>- P1: return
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
    P1->>+ P28: calls
    P28-->>- P1: return
    P0->>+ P7: calls
    P7-->>- P0: return
    P0->>+ P29: calls
    P29-->>- P0: return
    P0->>+ P30: calls
    P30-->>- P0: return
    P0->>+ P31: calls
    P31-->>- P0: return
```

## Connections by Relation

### calls
- [[POST()]] `INFERRED`
- [[GET()]] `EXTRACTED`
- [[deleteAnnouncementFromDb()]] `INFERRED`
- [[deleteEventFromDb()]] `INFERRED`
- [[deleteUserFromDb()]] `INFERRED`

### contains
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*