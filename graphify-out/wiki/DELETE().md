# DELETE()

> God node · 9 connections · [C:\Project\Faces-2026\app\api\admin\users\route.ts](file:///C:/Project/Faces-2026/app/api/admin/users/route.ts#L56)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as DELETE()
    participant P1 as POST()
    participant P2 as GET()
    participant P3 as getUsersFromDb()
    participant P4 as verifyAdminAuth()
    participant P5 as getTeamsFromDb()
    participant P6 as getEventsFromDb()
    participant P7 as getOfflineDeskPasswordFromDb()
    participant P8 as verifyOfflineDeskAuth()
    participant P9 as verifyUserAuth()
    participant P10 as extractToken()
    participant P11 as getAnnouncementsFromDb()
    participant P12 as getSmtpSettingsFromDb()
    participant P13 as getPaymentSettingsFromDb()
    participant P14 as getAuditLogsFromDb()
    participant P15 as getUserProfileFromDb()
    participant P16 as getClientIp()
    participant P17 as PUT()
    participant P18 as now
    participant P19 as saveTeamToDb()
    participant P20 as saveEventToDb()
    participant P21 as saveUserToDb()
    participant P22 as saveAnnouncementToDb()
    participant P23 as setOfflineDeskPasswordInDb()
    participant P24 as savePaymentSettingsToDb()
    participant P25 as checkRateLimit()
    participant P26 as saveSmtpSettingsToDb()
    participant P27 as removePlayerFromTeamInDb()
    participant P28 as addPlayerToTeamInDb()
    participant P29 as hashPassword()
    participant P30 as signToken()
    participant P31 as getTransporter()
    participant P32 as sendWelcomeEmail()
    participant P33 as verifyPassword()
    participant P34 as saveToLoginRegistrations()
    participant P35 as sanitizeInput()
    participant P36 as updateEventPaymentInSupabase()
    participant P37 as deleteAnnouncementFromDb()
    participant P38 as deleteEventFromDb()
    participant P39 as deleteUserFromDb()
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
    P2->>+ P6: calls
    P6-->>- P2: return
    P2->>+ P7: calls
    P7-->>- P2: return
    P2->>+ P8: calls
    P8-->>- P2: return
    P2->>+ P9: calls
    P9-->>- P2: return
    P2->>+ P10: calls
    P10-->>- P2: return
    P2->>+ P11: calls
    P11-->>- P2: return
    P2->>+ P12: calls
    P12-->>- P2: return
    P2->>+ P13: calls
    P13-->>- P2: return
    P2->>+ P14: calls
    P14-->>- P2: return
    P2->>+ P15: calls
    P15-->>- P2: return
    P2->>+ P16: calls
    P16-->>- P2: return
    P1->>+ P17: calls
    P17-->>- P1: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P18: calls
    P18-->>- P1: return
    P1->>+ P3: calls
    P3-->>- P1: return
    P1->>+ P4: calls
    P4-->>- P1: return
    P1->>+ P5: calls
    P5-->>- P1: return
    P1->>+ P19: calls
    P19-->>- P1: return
    P1->>+ P20: calls
    P20-->>- P1: return
    P1->>+ P21: calls
    P21-->>- P1: return
    P1->>+ P6: calls
    P6-->>- P1: return
    P1->>+ P22: calls
    P22-->>- P1: return
    P1->>+ P23: calls
    P23-->>- P1: return
    P1->>+ P24: calls
    P24-->>- P1: return
    P1->>+ P9: calls
    P9-->>- P1: return
    P1->>+ P7: calls
    P7-->>- P1: return
    P1->>+ P8: calls
    P8-->>- P1: return
    P1->>+ P25: calls
    P25-->>- P1: return
    P1->>+ P26: calls
    P26-->>- P1: return
    P1->>+ P12: calls
    P12-->>- P1: return
    P1->>+ P27: calls
    P27-->>- P1: return
    P1->>+ P28: calls
    P28-->>- P1: return
    P1->>+ P16: calls
    P16-->>- P1: return
    P1->>+ P29: calls
    P29-->>- P1: return
    P1->>+ P30: calls
    P30-->>- P1: return
    P1->>+ P31: calls
    P31-->>- P1: return
    P1->>+ P32: calls
    P32-->>- P1: return
    P1->>+ P33: calls
    P33-->>- P1: return
    P1->>+ P34: calls
    P34-->>- P1: return
    P1->>+ P35: calls
    P35-->>- P1: return
    P1->>+ P36: calls
    P36-->>- P1: return
    P0->>+ P2: calls
    P2-->>- P0: return
    P0->>+ P4: calls
    P4-->>- P0: return
    P0->>+ P37: calls
    P37-->>- P0: return
    P0->>+ P38: calls
    P38-->>- P0: return
    P0->>+ P39: calls
    P39-->>- P0: return
```

## Connections by Relation

### calls
- [[POST()]] `INFERRED`
- [[GET()]] `EXTRACTED`
- [[verifyAdminAuth()]] `INFERRED`
- [[deleteAnnouncementFromDb()]] `INFERRED`
- [[deleteEventFromDb()]] `INFERRED`
- [[deleteUserFromDb()]] `INFERRED`

### contains
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*