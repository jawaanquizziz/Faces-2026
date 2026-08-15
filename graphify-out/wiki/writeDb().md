# writeDb()

> God node · 13 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\db.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/lib/db.ts#L62)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as writeDb()
    participant P1 as saveTeamToDb()
    participant P2 as POST()
    participant P3 as GET()
    participant P4 as PUT()
    participant P5 as DELETE()
    participant P6 as now
    participant P7 as getUsersFromDb()
    participant P8 as verifyAdminAuth()
    participant P9 as getTeamsFromDb()
    participant P10 as forceSyncLocalDbToSupabase()
    participant P11 as saveEventToDb()
    participant P12 as saveUserToDb()
    participant P13 as getEventsFromDb()
    participant P14 as getSmtpSettingsFromDb()
    participant P15 as saveAnnouncementToDb()
    participant P16 as setOfflineDeskPasswordInDb()
    participant P17 as sendMail()
    participant P18 as savePaymentSettingsToDb()
    participant P19 as sendWelcomeEmail()
    participant P20 as verifyUserAuth()
    participant P21 as getOfflineDeskPasswordFromDb()
    participant P22 as verifyOfflineDeskAuth()
    participant P23 as checkRateLimit()
    participant P24 as saveSmtpSettingsToDb()
    participant P25 as getTransporter()
    participant P26 as removePlayerFromTeamInDb()
    participant P27 as addPlayerToTeamInDb()
    participant P28 as sendRegisteredEventsEmail()
    participant P29 as getClientIp()
    participant P30 as hashPassword()
    participant P31 as signToken()
    participant P32 as verifyPassword()
    participant P33 as saveToLoginRegistrations()
    participant P34 as sanitizeInput()
    participant P35 as updateEventPaymentInSupabase()
    participant P36 as readDb()
    participant P37 as invalidateCache()
    participant P38 as deleteEventFromDb()
    participant P39 as deleteUserFromDb()
    participant P40 as deleteAnnouncementFromDb()
    participant P41 as logAuditActivity()
    participant P42 as initDb()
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
    P2->>+ P7: calls
    P7-->>- P2: return
    P2->>+ P8: calls
    P8-->>- P2: return
    P2->>+ P9: calls
    P9-->>- P2: return
    P2->>+ P1: calls
    P1-->>- P2: return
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
    P2->>+ P33: calls
    P33-->>- P2: return
    P2->>+ P34: calls
    P34-->>- P2: return
    P2->>+ P35: calls
    P35-->>- P2: return
    P1->>+ P36: calls
    P36-->>- P1: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P37: calls
    P37-->>- P1: return
    P1->>+ P27: calls
    P27-->>- P1: return
    P1->>+ P26: calls
    P26-->>- P1: return
    P0->>+ P11: calls
    P11-->>- P0: return
    P0->>+ P12: calls
    P12-->>- P0: return
    P0->>+ P38: calls
    P38-->>- P0: return
    P0->>+ P39: calls
    P39-->>- P0: return
    P0->>+ P15: calls
    P15-->>- P0: return
    P0->>+ P40: calls
    P40-->>- P0: return
    P0->>+ P16: calls
    P16-->>- P0: return
    P0->>+ P18: calls
    P18-->>- P0: return
    P0->>+ P24: calls
    P24-->>- P0: return
    P0->>+ P41: calls
    P41-->>- P0: return
    P0->>+ P42: calls
    P42-->>- P0: return
```

## Connections by Relation

### calls
- [[saveTeamToDb()]] `EXTRACTED`
- [[saveEventToDb()]] `EXTRACTED`
- [[saveUserToDb()]] `EXTRACTED`
- [[deleteEventFromDb()]] `EXTRACTED`
- [[deleteUserFromDb()]] `EXTRACTED`
- [[saveAnnouncementToDb()]] `EXTRACTED`
- [[deleteAnnouncementFromDb()]] `EXTRACTED`
- [[setOfflineDeskPasswordInDb()]] `EXTRACTED`
- [[savePaymentSettingsToDb()]] `EXTRACTED`
- [[saveSmtpSettingsToDb()]] `EXTRACTED`
- [[logAuditActivity()]] `EXTRACTED`
- [[initDb()]] `EXTRACTED`

### contains
- [[db.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*