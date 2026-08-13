# readDb()

> God node · 22 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\db.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/lib/db.ts#L43)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as readDb()
    participant P1 as getUsersFromDb()
    participant P2 as POST()
    participant P3 as PUT()
    participant P4 as DELETE()
    participant P5 as now
    participant P6 as getTeamsFromDb()
    participant P7 as saveTeamToDb()
    participant P8 as saveEventToDb()
    participant P9 as saveUserToDb()
    participant P10 as getEventsFromDb()
    participant P11 as saveAnnouncementToDb()
    participant P12 as setOfflineDeskPasswordInDb()
    participant P13 as verifyAdminAuth()
    participant P14 as savePaymentSettingsToDb()
    participant P15 as getOfflineDeskPasswordFromDb()
    participant P16 as saveSmtpSettingsToDb()
    participant P17 as getSmtpSettingsFromDb()
    participant P18 as removePlayerFromTeamInDb()
    participant P19 as addPlayerToTeamInDb()
    participant P20 as getTransporter()
    participant P21 as sendWelcomeEmail()
    participant P22 as saveToLoginRegistrations()
    participant P23 as sanitizeInput()
    participant P24 as updateEventPaymentInSupabase()
    participant P25 as GET()
    participant P26 as setCache()
    participant P27 as syncLocalDbToSupabase()
    participant P28 as getUserProfileFromDb()
    participant P29 as deleteEventFromDb()
    participant P30 as deleteUserFromDb()
    participant P31 as deleteAnnouncementFromDb()
    participant P32 as getAnnouncementsFromDb()
    participant P33 as getPaymentSettingsFromDb()
    participant P34 as logAuditActivity()
    participant P35 as initDb()
    participant P36 as getAuditLogsFromDb()
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P2: calls
    P2-->>- P1: return
    P2->>+ P3: calls
    P3-->>- P2: return
    P2->>+ P1: calls
    P1-->>- P2: return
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
    P1->>+ P25: calls
    P25-->>- P1: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P26: calls
    P26-->>- P1: return
    P1->>+ P3: calls
    P3-->>- P1: return
    P1->>+ P27: calls
    P27-->>- P1: return
    P1->>+ P28: calls
    P28-->>- P1: return
    P0->>+ P6: calls
    P6-->>- P0: return
    P0->>+ P7: calls
    P7-->>- P0: return
    P0->>+ P10: calls
    P10-->>- P0: return
    P0->>+ P8: calls
    P8-->>- P0: return
    P0->>+ P9: calls
    P9-->>- P0: return
    P0->>+ P29: calls
    P29-->>- P0: return
    P0->>+ P30: calls
    P30-->>- P0: return
    P0->>+ P11: calls
    P11-->>- P0: return
    P0->>+ P31: calls
    P31-->>- P0: return
    P0->>+ P15: calls
    P15-->>- P0: return
    P0->>+ P12: calls
    P12-->>- P0: return
    P0->>+ P14: calls
    P14-->>- P0: return
    P0->>+ P27: calls
    P27-->>- P0: return
    P0->>+ P32: calls
    P32-->>- P0: return
    P0->>+ P33: calls
    P33-->>- P0: return
    P0->>+ P17: calls
    P17-->>- P0: return
    P0->>+ P16: calls
    P16-->>- P0: return
    P0->>+ P34: calls
    P34-->>- P0: return
    P0->>+ P35: calls
    P35-->>- P0: return
    P0->>+ P36: calls
    P36-->>- P0: return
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