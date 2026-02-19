# Project Memory

## TBSG API

- **Base URL:** `https://tbsg.temenos.com/api/v1.0`
- **Auth:** Bearer token in `Authorization` header
- **SSL:** needs `verify=False` workaround from this machine (use Python urllib/requests, not curl)
- **Token owner:** gpanagiotopoulos

### Endpoints

#### GET `/models`
Returns available RAG models grouped by region (49 total).

**Regions & Models:**
- **global:** InvestorRelations, Analytics, Payments, DataHub, TechnologyOverview, ExtensibilityAdvisor, SaaSUniformTerms, SecurityFramework, ComposableBanking, DataSource, FactSheets, FuncTransactWealth, TemenosPolicies, FuncFCM, digital_model, funcWealthTAP, TechTAP, FuncPaymentsHub, **FuncTransactGeneric**, Exchange, ExternalIBMResearch, AllGlobalModels, AllMEAModels, AllUSModels, AllModels
- **americas:** VendorProfileUs, SupportUs, TransactUs, LMSCollectionsUs, LMSLoanOriginationUs, PaymentsUs
- **mea:** PlatformFrameworkMea, ExtensibilityMea, DataMea, SecurityMea, SaaSMea, TransactMea, PaymentsMea, FcmMea, AnalyticsMea, FinancialInclusionMea, TacMea, IslamicMea, RiskMea, AIMea, DigitalMea, PoliciesMea, ModelBankMea, IntegrationMea

#### POST `/query`
Ask a question against a RAG model.

**Required fields:**
- `question` (string) — the question to ask
- `region` (string) — `"global"`, `"americas"`, or `"mea"`
- `RAGmodelId` (string) — model ID from `/models`

**Example request body:**
```json
{
  "question": "What are the key features of Temenos Corporate and Commercial Lending?",
  "region": "global",
  "RAGmodelId": "FuncTransactGeneric"
}
```

**Response structure:**
```json
{
  "data": {
    "answer": "...",
    "context_used": false,
    "model_ids": ["FuncTransactGeneric"],
    "models_queried": 1,
    "question": "...",
    "region": "global"
  },
  "metadata": {
    "api_version": "v1.0",
    "query_type": "single_model",
    "response_length": 2017,
    "timestamp": "..."
  },
  "status": "success"
}
```

### Technical Notes
- curl has issues with the Bearer token on this machine; use **Python urllib or requests** instead
- Allow at least **60s timeout** for query responses
- SSL cert verification fails on macOS — use `ssl.create_default_context()` with `check_hostname=False` and `verify_mode=ssl.CERT_NONE`

---

## Project Context
- Temenos Corporate & Commercial Lending value selling materials in `assets/` folder
- PowerPoint deck (`Value selling in Corporate & Commercial Lending.pptx`) covers:
  - Market challenges (fragmented systems, manual processes)
  - Lending lifecycle (front/middle/back office)
  - Solution features (bilateral, syndicated, club loans, pricing grids, covenants, etc.)
  - Customer success stories: AIB (Ireland), Commerce Bank (US), Arab Energy Fund (Saudi Arabia)
