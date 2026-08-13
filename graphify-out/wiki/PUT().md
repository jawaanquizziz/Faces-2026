# PUT()

> God node · 8 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\api\admin\users\route.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/api/admin/users/route.ts#L13)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as PUT()
    participant P1 as POST()
    participant P2 as getUsersFromDb()
    participant P3 as GET()
    participant P4 as readDb()
    participant P5 as setCache()
    participant P6 as syncLocalDbToSupabase()
    participant P7 as getUserProfileFromDb()
    participant P8 as DELETE()
    participant P9 as deleteAnnouncementFromDb()
    participant P10 as deleteEventFromDb()
    participant P11 as deleteUserFromDb()
    participant P12 as now
    participant P13 as getTeamsFromDb()
    participant P14 as saveTeamToDb()
    participant P15 as saveEventToDb()
    participant P16 as saveUserToDb()
    participant P17 as getEventsFromDb()
    participant P18 as saveAnnouncementToDb()
    participant P19 as setOfflineDeskPasswordInDb()
    participant P20 as verifyAdminAuth()
    participant P21 as savePaymentSettingsToDb()
    participant P22 as getOfflineDeskPasswordFromDb()
    participant P23 as saveSmtpSettingsToDb()
    participant P24 as getSmtpSettingsFromDb()
    participant P25 as removePlayerFromTeamInDb()
    participant P26 as addPlayerToTeamInDb()
    participant P27 as getTransporter()
    participant P28 as sendWelcomeEmail()
    participant P29 as saveToLoginRegistrations()
    participant P30 as sanitizeInput()
    participant P31 as updateEventPaymentInSupabase()
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P0: calls
    P0-->>- P1: return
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
    P2->>+ P0: calls
    P0-->>- P2: return
    P2->>+ P6: calls
    P6-->>- P2: return
    P2->>+ P7: calls
    P7-->>- P2: return
    P1->>+ P8: calls
    P8-->>- P1: return
    P8->>+ P1: calls
    P1-->>- P8: return
    P8->>+ P3: calls
    P3-->>- P8: return
    P8->>+ P9: calls
    P9-->>- P8: return
    P8->>+ P10: calls
    P10-->>- P8: return
    P8->>+ P11: calls
    P11-->>- P8: return
    P1->>+ P12: calls
    P12-->>- P1: return
    P1->>+ P13: calls
    P13-->>- P1: return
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
    P1->>+ P28: calls
    P28-->>- P1: return
    P1->>+ P29: calls
    P29-->>- P1: return
    P1->>+ P30: calls
    P30-->>- P1: return
    P1->>+ P31: calls
    P31-->>- P1: return
    P0->>+ P2: calls
    P2-->>- P0: return
    P0->>+ P17: calls
    P17-->>- P0: return
    P0->>+ P15: calls
    P15-->>- P0: return
    P0->>+ P16: calls
    P16-->>- P0: return
```

## Connections by Relation

### calls
- [[POST()]] `EXTRACTED`
- [[getUsersFromDb()]] `INFERRED`
- [[getEventsFromDb()]] `INFERRED`
- [[saveEventToDb()]] `INFERRED`
- [[saveUserToDb()]] `INFERRED`

### contains
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*