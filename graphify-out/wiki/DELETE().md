# DELETE()

> God node · 9 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\api\admin\users\route.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/api/admin/users/route.ts#L57)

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
    participant P7 as getSmtpSettingsFromDb()
    participant P8 as getOfflineDeskPasswordFromDb()
    participant P9 as verifyOfflineDeskAuth()
    participant P10 as verifyUserAuth()
    participant P11 as extractToken()
    participant P12 as getAnnouncementsFromDb()
    participant P13 as getPaymentSettingsFromDb()
    participant P14 as getAuditLogsFromDb()
    participant P15 as getUserProfileFromDb()
    participant P16 as getClientIp()
    participant P17 as PUT()
    participant P18 as now
    participant P19 as saveTeamToDb()
    participant P20 as forceSyncLocalDbToSupabase()
    participant P21 as saveEventToDb()
    participant P22 as saveUserToDb()
    participant P23 as saveAnnouncementToDb()
    participant P24 as setOfflineDeskPasswordInDb()
    participant P25 as sendMail()
    participant P26 as savePaymentSettingsToDb()
    participant P27 as sendWelcomeEmail()
    participant P28 as checkRateLimit()
    participant P29 as saveSmtpSettingsToDb()
    participant P30 as getTransporter()
    participant P31 as removePlayerFromTeamInDb()
    participant P32 as addPlayerToTeamInDb()
    participant P33 as sendRegisteredEventsEmail()
    participant P34 as hashPassword()
    participant P35 as signToken()
    participant P36 as verifyPassword()
    participant P37 as saveToLoginRegistrations()
    participant P38 as sanitizeInput()
    participant P39 as updateEventPaymentInSupabase()
    participant P40 as deleteAnnouncementFromDb()
    participant P41 as deleteEventFromDb()
    participant P42 as deleteUserFromDb()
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
    P1->>+ P22: calls
    P22-->>- P1: return
    P1->>+ P6: calls
    P6-->>- P1: return
    P1->>+ P7: calls
    P7-->>- P1: return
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
    P1->>+ P10: calls
    P10-->>- P1: return
    P1->>+ P8: calls
    P8-->>- P1: return
    P1->>+ P9: calls
    P9-->>- P1: return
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
    P1->>+ P33: calls
    P33-->>- P1: return
    P1->>+ P16: calls
    P16-->>- P1: return
    P1->>+ P34: calls
    P34-->>- P1: return
    P1->>+ P35: calls
    P35-->>- P1: return
    P1->>+ P36: calls
    P36-->>- P1: return
    P1->>+ P37: calls
    P37-->>- P1: return
    P1->>+ P38: calls
    P38-->>- P1: return
    P1->>+ P39: calls
    P39-->>- P1: return
    P0->>+ P2: calls
    P2-->>- P0: return
    P0->>+ P4: calls
    P4-->>- P0: return
    P0->>+ P40: calls
    P40-->>- P0: return
    P0->>+ P41: calls
    P41-->>- P0: return
    P0->>+ P42: calls
    P42-->>- P0: return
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