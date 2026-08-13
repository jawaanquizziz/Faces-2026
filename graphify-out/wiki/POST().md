# POST()

> God node · 38 connections · [C:\Users\Jawaan Santh\Desktop\faces-2026\app\api\offline\razorpay\verify\route.ts](file:///C:/Users/Jawaan%20Santh/Desktop/faces-2026/app/api/offline/razorpay/verify/route.ts#L6)

## Call Trace Diagram

```mermaid
sequenceDiagram
    participant P0 as POST()
    participant P1 as PUT()
    participant P2 as getUsersFromDb()
    participant P3 as GET()
    participant P4 as readDb()
    participant P5 as setCache()
    participant P6 as syncLocalDbToSupabase()
    participant P7 as getUserProfileFromDb()
    participant P8 as getEventsFromDb()
    participant P9 as saveEventToDb()
    participant P10 as saveUserToDb()
    participant P11 as DELETE()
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
    P0->>+ P1: calls
    P1-->>- P0: return
    P1->>+ P0: calls
    P0-->>- P1: return
    P1->>+ P2: calls
    P2-->>- P1: return
    P2->>+ P0: calls
    P0-->>- P2: return
    P2->>+ P3: calls
    P3-->>- P2: return
    P2->>+ P4: calls
    P4-->>- P2: return
    P2->>+ P5: calls
    P5-->>- P2: return
    P2->>+ P1: calls
    P1-->>- P2: return
    P2->>+ P6: calls
    P6-->>- P2: return
    P2->>+ P7: calls
    P7-->>- P2: return
    P1->>+ P8: calls
    P8-->>- P1: return
    P8->>+ P0: calls
    P0-->>- P8: return
    P8->>+ P3: calls
    P3-->>- P8: return
    P8->>+ P4: calls
    P4-->>- P8: return
    P8->>+ P5: calls
    P5-->>- P8: return
    P8->>+ P1: calls
    P1-->>- P8: return
    P1->>+ P9: calls
    P9-->>- P1: return
    P1->>+ P10: calls
    P10-->>- P1: return
    P0->>+ P2: calls
    P2-->>- P0: return
    P0->>+ P11: calls
    P11-->>- P0: return
    P0->>+ P12: calls
    P12-->>- P0: return
    P0->>+ P13: calls
    P13-->>- P0: return
    P0->>+ P14: calls
    P14-->>- P0: return
    P0->>+ P9: calls
    P9-->>- P0: return
    P0->>+ P10: calls
    P10-->>- P0: return
    P0->>+ P8: calls
    P8-->>- P0: return
    P0->>+ P15: calls
    P15-->>- P0: return
    P0->>+ P16: calls
    P16-->>- P0: return
    P0->>+ P17: calls
    P17-->>- P0: return
    P0->>+ P18: calls
    P18-->>- P0: return
    P0->>+ P19: calls
    P19-->>- P0: return
    P0->>+ P20: calls
    P20-->>- P0: return
    P0->>+ P21: calls
    P21-->>- P0: return
    P0->>+ P22: calls
    P22-->>- P0: return
    P0->>+ P23: calls
    P23-->>- P0: return
    P0->>+ P24: calls
    P24-->>- P0: return
    P0->>+ P25: calls
    P25-->>- P0: return
    P0->>+ P26: calls
    P26-->>- P0: return
    P0->>+ P27: calls
    P27-->>- P0: return
    P0->>+ P28: calls
    P28-->>- P0: return
```

## Connections by Relation

### calls
- [[PUT()]] `EXTRACTED`
- [[getUsersFromDb()]] `INFERRED`
- [[DELETE()]] `INFERRED`
- [[now]] `INFERRED`
- [[getTeamsFromDb()]] `INFERRED`
- [[saveTeamToDb()]] `INFERRED`
- [[saveEventToDb()]] `INFERRED`
- [[saveUserToDb()]] `INFERRED`
- [[getEventsFromDb()]] `INFERRED`
- [[saveAnnouncementToDb()]] `INFERRED`
- [[setOfflineDeskPasswordInDb()]] `INFERRED`
- [[verifyAdminAuth()]] `INFERRED`
- [[savePaymentSettingsToDb()]] `INFERRED`
- [[getOfflineDeskPasswordFromDb()]] `INFERRED`
- [[saveSmtpSettingsToDb()]] `INFERRED`
- [[getSmtpSettingsFromDb()]] `INFERRED`
- [[removePlayerFromTeamInDb()]] `INFERRED`
- [[addPlayerToTeamInDb()]] `INFERRED`
- [[getTransporter()]] `INFERRED`
- [[sendWelcomeEmail()]] `INFERRED`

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