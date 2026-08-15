# POST()

> God node · 52 connections · [C:\Project\Faces-2026\app\api\offline\razorpay\verify\route.ts](file:///C:/Project/Faces-2026/app/api/offline/razorpay/verify/route.ts#L7)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as POST()
    participant P1 as GET()
    participant P2 as DELETE()
    participant P3 as verifyAdminAuth()
    participant P4 as deleteAnnouncementFromDb()
    participant P5 as deleteEventFromDb()
    participant P6 as deleteUserFromDb()
    participant P7 as getUsersFromDb()
    participant P8 as readDb()
    participant P9 as PUT()
    participant P10 as setCache()
    participant P11 as syncLocalDbToSupabase()
    participant P12 as getUserProfileFromDb()
    participant P13 as getTeamsFromDb()
    participant P14 as getEventsFromDb()
    participant P15 as getSmtpSettingsFromDb()
    participant P16 as getOfflineDeskPasswordFromDb()
    participant P17 as verifyOfflineDeskAuth()
    participant P18 as verifyUserAuth()
    participant P19 as extractToken()
    participant P20 as getAnnouncementsFromDb()
    participant P21 as getPaymentSettingsFromDb()
    participant P22 as getAuditLogsFromDb()
    participant P23 as getClientIp()
    participant P24 as now
    participant P25 as saveTeamToDb()
    participant P26 as forceSyncLocalDbToSupabase()
    participant P27 as saveEventToDb()
    participant P28 as saveUserToDb()
    participant P29 as saveAnnouncementToDb()
    participant P30 as setOfflineDeskPasswordInDb()
    participant P31 as sendMail()
    participant P32 as savePaymentSettingsToDb()
    participant P33 as sendWelcomeEmail()
    participant P34 as checkRateLimit()
    participant P35 as saveSmtpSettingsToDb()
    participant P36 as getTransporter()
    participant P37 as removePlayerFromTeamInDb()
    participant P38 as addPlayerToTeamInDb()
    participant P39 as sendRegisteredEventsEmail()
    participant P40 as hashPassword()
    participant P41 as signToken()
    participant P42 as verifyPassword()
    participant P43 as saveToLoginRegistrations()
    participant P44 as sanitizeInput()
    participant P45 as updateEventPaymentInSupabase()
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P2: calls
    P2-->>- P1: return
    P2->>+ P0: calls
    P0-->>- P2: return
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
    P1->>+ P7: calls
    P7-->>- P1: return
    P7->>+ P0: calls
    P0-->>- P7: return
    P7->>+ P1: calls
    P1-->>- P7: return
    P7->>+ P8: calls
    P8-->>- P7: return
    P7->>+ P9: calls
    P9-->>- P7: return
    P7->>+ P10: calls
    P10-->>- P7: return
    P7->>+ P11: calls
    P11-->>- P7: return
    P7->>+ P12: calls
    P12-->>- P7: return
    P1->>+ P3: calls
    P3-->>- P1: return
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
    P1->>+ P12: calls
    P12-->>- P1: return
    P1->>+ P23: calls
    P23-->>- P1: return
    P0->>+ P9: calls
    P9-->>- P0: return
    P0->>+ P2: calls
    P2-->>- P0: return
    P0->>+ P24: calls
    P24-->>- P0: return
    P0->>+ P7: calls
    P7-->>- P0: return
    P0->>+ P3: calls
    P3-->>- P0: return
    P0->>+ P13: calls
    P13-->>- P0: return
    P0->>+ P25: calls
    P25-->>- P0: return
    P0->>+ P26: calls
    P26-->>- P0: return
    P0->>+ P27: calls
    P27-->>- P0: return
    P0->>+ P28: calls
    P28-->>- P0: return
    P0->>+ P14: calls
    P14-->>- P0: return
    P0->>+ P15: calls
    P15-->>- P0: return
    P0->>+ P29: calls
    P29-->>- P0: return
    P0->>+ P30: calls
    P30-->>- P0: return
    P0->>+ P31: calls
    P31-->>- P0: return
    P0->>+ P32: calls
    P32-->>- P0: return
    P0->>+ P33: calls
    P33-->>- P0: return
    P0->>+ P18: calls
    P18-->>- P0: return
    P0->>+ P16: calls
    P16-->>- P0: return
    P0->>+ P17: calls
    P17-->>- P0: return
    P0->>+ P34: calls
    P34-->>- P0: return
    P0->>+ P35: calls
    P35-->>- P0: return
    P0->>+ P36: calls
    P36-->>- P0: return
    P0->>+ P37: calls
    P37-->>- P0: return
    P0->>+ P38: calls
    P38-->>- P0: return
    P0->>+ P39: calls
    P39-->>- P0: return
    P0->>+ P23: calls
    P23-->>- P0: return
    P0->>+ P40: calls
    P40-->>- P0: return
    P0->>+ P41: calls
    P41-->>- P0: return
    P0->>+ P42: calls
    P42-->>- P0: return
    P0->>+ P43: calls
    P43-->>- P0: return
    P0->>+ P44: calls
    P44-->>- P0: return
    P0->>+ P45: calls
    P45-->>- P0: return
```

## Connections by Relation

### calls
- [[GET()]] `INFERRED`
- [[PUT()]] `EXTRACTED`
- [[DELETE()]] `INFERRED`
- [[now]] `INFERRED`
- [[getUsersFromDb()]] `INFERRED`
- [[verifyAdminAuth()]] `INFERRED`
- [[getTeamsFromDb()]] `INFERRED`
- [[saveTeamToDb()]] `INFERRED`
- [[forceSyncLocalDbToSupabase()]] `INFERRED`
- [[saveEventToDb()]] `INFERRED`
- [[saveUserToDb()]] `INFERRED`
- [[getEventsFromDb()]] `INFERRED`
- [[getSmtpSettingsFromDb()]] `INFERRED`
- [[saveAnnouncementToDb()]] `INFERRED`
- [[setOfflineDeskPasswordInDb()]] `INFERRED`
- [[sendMail()]] `INFERRED`
- [[savePaymentSettingsToDb()]] `INFERRED`
- [[sendWelcomeEmail()]] `INFERRED`
- [[verifyUserAuth()]] `INFERRED`
- [[getOfflineDeskPasswordFromDb()]] `INFERRED`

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
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`
- [[route.ts]] `EXTRACTED`

---

*Part of the graphify knowledge wiki. See [[index]] to navigate.*