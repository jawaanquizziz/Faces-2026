# GET()

> God node · 31 connections · [C:\Project\Faces-2026\app\api\teams\lookup\route.ts](file:///C:/Project/Faces-2026/app/api/teams/lookup/route.ts#L5)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as GET()
    participant P1 as POST()
    participant P2 as PUT()
    participant P3 as getUsersFromDb()
    participant P4 as verifyAdminAuth()
    participant P5 as getEventsFromDb()
    participant P6 as saveEventToDb()
    participant P7 as saveUserToDb()
    participant P8 as hashPassword()
    participant P9 as DELETE()
    participant P10 as deleteAnnouncementFromDb()
    participant P11 as deleteEventFromDb()
    participant P12 as deleteUserFromDb()
    participant P13 as now
    participant P14 as getTeamsFromDb()
    participant P15 as saveTeamToDb()
    participant P16 as forceSyncLocalDbToSupabase()
    participant P17 as getSmtpSettingsFromDb()
    participant P18 as saveAnnouncementToDb()
    participant P19 as setOfflineDeskPasswordInDb()
    participant P20 as sendMail()
    participant P21 as savePaymentSettingsToDb()
    participant P22 as sendWelcomeEmail()
    participant P23 as verifyUserAuth()
    participant P24 as getOfflineDeskPasswordFromDb()
    participant P25 as verifyOfflineDeskAuth()
    participant P26 as checkRateLimit()
    participant P27 as saveSmtpSettingsToDb()
    participant P28 as getTransporter()
    participant P29 as removePlayerFromTeamInDb()
    participant P30 as addPlayerToTeamInDb()
    participant P31 as sendRegisteredEventsEmail()
    participant P32 as getClientIp()
    participant P33 as signToken()
    participant P34 as verifyPassword()
    participant P35 as saveToLoginRegistrations()
    participant P36 as sanitizeInput()
    participant P37 as updateEventPaymentInSupabase()
    participant P38 as extractToken()
    participant P39 as getAnnouncementsFromDb()
    participant P40 as getPaymentSettingsFromDb()
    participant P41 as getAuditLogsFromDb()
    participant P42 as getUserProfileFromDb()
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
    P2->>+ P6: calls
    P6-->>- P2: return
    P2->>+ P7: calls
    P7-->>- P2: return
    P2->>+ P8: calls
    P8-->>- P2: return
    P1->>+ P9: calls
    P9-->>- P1: return
    P9->>+ P1: calls
    P1-->>- P9: return
    P9->>+ P0: calls
    P0-->>- P9: return
    P9->>+ P4: calls
    P4-->>- P9: return
    P9->>+ P10: calls
    P10-->>- P9: return
    P9->>+ P11: calls
    P11-->>- P9: return
    P9->>+ P12: calls
    P12-->>- P9: return
    P1->>+ P13: calls
    P13-->>- P1: return
    P1->>+ P3: calls
    P3-->>- P1: return
    P1->>+ P4: calls
    P4-->>- P1: return
    P1->>+ P14: calls
    P14-->>- P1: return
    P1->>+ P15: calls
    P15-->>- P1: return
    P1->>+ P16: calls
    P16-->>- P1: return
    P1->>+ P6: calls
    P6-->>- P1: return
    P1->>+ P7: calls
    P7-->>- P1: return
    P1->>+ P5: calls
    P5-->>- P1: return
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
    P1->>+ P32: calls
    P32-->>- P1: return
    P1->>+ P8: calls
    P8-->>- P1: return
    P1->>+ P33: calls
    P33-->>- P1: return
    P1->>+ P34: calls
    P34-->>- P1: return
    P1->>+ P35: calls
    P35-->>- P1: return
    P1->>+ P36: calls
    P36-->>- P1: return
    P1->>+ P37: calls
    P37-->>- P1: return
    P0->>+ P9: calls
    P9-->>- P0: return
    P0->>+ P3: calls
    P3-->>- P0: return
    P0->>+ P4: calls
    P4-->>- P0: return
    P0->>+ P14: calls
    P14-->>- P0: return
    P0->>+ P5: calls
    P5-->>- P0: return
    P0->>+ P17: calls
    P17-->>- P0: return
    P0->>+ P24: calls
    P24-->>- P0: return
    P0->>+ P25: calls
    P25-->>- P0: return
    P0->>+ P23: calls
    P23-->>- P0: return
    P0->>+ P38: calls
    P38-->>- P0: return
    P0->>+ P39: calls
    P39-->>- P0: return
    P0->>+ P40: calls
    P40-->>- P0: return
    P0->>+ P41: calls
    P41-->>- P0: return
    P0->>+ P42: calls
    P42-->>- P0: return
    P0->>+ P32: calls
    P32-->>- P0: return
```

## Connections by Relation

### calls
- [[POST()]] `INFERRED`
- [[DELETE()]] `EXTRACTED`
- [[getUsersFromDb()]] `INFERRED`
- [[verifyAdminAuth()]] `INFERRED`
- [[getTeamsFromDb()]] `INFERRED`
- [[getEventsFromDb()]] `INFERRED`
- [[getSmtpSettingsFromDb()]] `INFERRED`
- [[getOfflineDeskPasswordFromDb()]] `INFERRED`
- [[verifyOfflineDeskAuth()]] `INFERRED`
- [[verifyUserAuth()]] `INFERRED`
- [[extractToken()]] `INFERRED`
- [[getAnnouncementsFromDb()]] `INFERRED`
- [[getPaymentSettingsFromDb()]] `INFERRED`
- [[getAuditLogsFromDb()]] `INFERRED`
- [[getUserProfileFromDb()]] `INFERRED`
- [[getClientIp()]] `INFERRED`

### contains
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*