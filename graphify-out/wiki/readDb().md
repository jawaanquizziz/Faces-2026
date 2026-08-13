# readDb()

> God node · 22 connections · [C:\Project\Faces-2026\app\lib\db.ts](file:///C:/Project/Faces-2026/app/lib/db.ts#L43)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as readDb()
    participant P1 as getUsersFromDb()
    participant P2 as POST()
    participant P3 as GET()
    participant P4 as PUT()
    participant P5 as DELETE()
    participant P6 as now
    participant P7 as verifyAdminAuth()
    participant P8 as getTeamsFromDb()
    participant P9 as saveTeamToDb()
    participant P10 as saveEventToDb()
    participant P11 as saveUserToDb()
    participant P12 as getEventsFromDb()
    participant P13 as saveAnnouncementToDb()
    participant P14 as setOfflineDeskPasswordInDb()
    participant P15 as savePaymentSettingsToDb()
    participant P16 as verifyUserAuth()
    participant P17 as getOfflineDeskPasswordFromDb()
    participant P18 as verifyOfflineDeskAuth()
    participant P19 as checkRateLimit()
    participant P20 as saveSmtpSettingsToDb()
    participant P21 as getSmtpSettingsFromDb()
    participant P22 as removePlayerFromTeamInDb()
    participant P23 as addPlayerToTeamInDb()
    participant P24 as getClientIp()
    participant P25 as hashPassword()
    participant P26 as signToken()
    participant P27 as getTransporter()
    participant P28 as sendWelcomeEmail()
    participant P29 as verifyPassword()
    participant P30 as saveToLoginRegistrations()
    participant P31 as sanitizeInput()
    participant P32 as updateEventPaymentInSupabase()
    participant P33 as setCache()
    participant P34 as syncLocalDbToSupabase()
    participant P35 as getUserProfileFromDb()
    participant P36 as deleteEventFromDb()
    participant P37 as deleteUserFromDb()
    participant P38 as deleteAnnouncementFromDb()
    participant P39 as getAnnouncementsFromDb()
    participant P40 as getPaymentSettingsFromDb()
    participant P41 as logAuditActivity()
    participant P42 as initDb()
    participant P43 as getAuditLogsFromDb()
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P2: calls
    P2-->>- P1: return
    P2->>+ P3: calls
    P3-->>- P2: return
    P2->>+ P4: calls
    P4-->>- P2: return
    P2->>+ P5: calls
    P5-->>- P2: return
    P2->>+ P6: calls
    P6-->>- P2: return
    P2->>+ P1: calls
    P1-->>- P2: return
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
    P2->>+ P17: calls
    P17-->>- P2: return
    P2->>+ P18: calls
    P18-->>- P2: return
    P2->>+ P19: calls
    P19-->>- P2: return
    P2->>+ P20: calls
    P20-->>- P2: return
    P2->>+ P21: calls
    P21-->>- P2: return
    P2->>+ P22: calls
    P22-->>- P2: return
    P2->>+ P23: calls
    P23-->>- P2: return
    P2->>+ P24: calls
    P24-->>- P2: return
    P2->>+ P25: calls
    P25-->>- P2: return
    P2->>+ P26: calls
    P26-->>- P2: return
    P2->>+ P27: calls
    P27-->>- P2: return
    P2->>+ P28: calls
    P28-->>- P2: return
    P2->>+ P29: calls
    P29-->>- P2: return
    P2->>+ P30: calls
    P30-->>- P2: return
    P2->>+ P31: calls
    P31-->>- P2: return
    P2->>+ P32: calls
    P32-->>- P2: return
    P1->>+ P3: calls
    P3-->>- P1: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P4: calls
    P4-->>- P1: return
    P1->>+ P33: calls
    P33-->>- P1: return
    P1->>+ P34: calls
    P34-->>- P1: return
    P1->>+ P35: calls
    P35-->>- P1: return
    P0->>+ P8: calls
    P8-->>- P0: return
    P0->>+ P9: calls
    P9-->>- P0: return
    P0->>+ P12: calls
    P12-->>- P0: return
    P0->>+ P10: calls
    P10-->>- P0: return
    P0->>+ P11: calls
    P11-->>- P0: return
    P0->>+ P36: calls
    P36-->>- P0: return
    P0->>+ P37: calls
    P37-->>- P0: return
    P0->>+ P13: calls
    P13-->>- P0: return
    P0->>+ P38: calls
    P38-->>- P0: return
    P0->>+ P17: calls
    P17-->>- P0: return
    P0->>+ P14: calls
    P14-->>- P0: return
    P0->>+ P15: calls
    P15-->>- P0: return
    P0->>+ P34: calls
    P34-->>- P0: return
    P0->>+ P39: calls
    P39-->>- P0: return
    P0->>+ P40: calls
    P40-->>- P0: return
    P0->>+ P21: calls
    P21-->>- P0: return
    P0->>+ P20: calls
    P20-->>- P0: return
    P0->>+ P41: calls
    P41-->>- P0: return
    P0->>+ P42: calls
    P42-->>- P0: return
    P0->>+ P43: calls
    P43-->>- P0: return
```

## Connections by Relation

### calls
- [[getUsersFromDb()]] `EXTRACTED`
- [[getTeamsFromDb()]] `EXTRACTED`
- [[saveTeamToDb()]] `EXTRACTED`
- [[getEventsFromDb()]] `EXTRACTED`
- [[saveEventToDb()]] `EXTRACTED`
- [[saveUserToDb()]] `EXTRACTED`
- [[deleteEventFromDb()]] `EXTRACTED`
- [[deleteUserFromDb()]] `EXTRACTED`
- [[saveAnnouncementToDb()]] `EXTRACTED`
- [[deleteAnnouncementFromDb()]] `EXTRACTED`
- [[getOfflineDeskPasswordFromDb()]] `EXTRACTED`
- [[setOfflineDeskPasswordInDb()]] `EXTRACTED`
- [[savePaymentSettingsToDb()]] `EXTRACTED`
- [[syncLocalDbToSupabase()]] `EXTRACTED`
- [[getAnnouncementsFromDb()]] `EXTRACTED`
- [[getPaymentSettingsFromDb()]] `EXTRACTED`
- [[getSmtpSettingsFromDb()]] `EXTRACTED`
- [[saveSmtpSettingsToDb()]] `EXTRACTED`
- [[logAuditActivity()]] `EXTRACTED`
- [[initDb()]] `EXTRACTED`

### contains
- [[db.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*