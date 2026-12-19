# ZBE Mobile App — UI Audit & API Map (Phase R0)

> Baseline audit of the existing React Native UI before backend integration. No application code was modified in this step.

---

## 1. Stack Found

| Dimension | Finding |
| :--- | :--- |
| **Framework** | **Bare React Native `0.88.1`** (`@react-native-community/cli` `20.2.0`, `react` `19.3.0`) — **not Expo** |
| **Language** | **TypeScript** (`tsconfig.json`, `.ts` / `.tsx`) |
| **Navigation** | **Custom state-based router in `App.tsx`** (`useState<AppScreen>('onboarding')` + `PREVIOUS_SCREEN` map + `BackHandler`) and inline sub-screen `useState` inside several screens. `@react-navigation/native` & `@react-navigation/native-stack` are in `package.json` but **unused**. |
| **State Management** | Local `useState` in `App.tsx` and individual screens, plus `LanguageContext` (`src/i18n/LanguageContext.tsx`). No Redux, Zustand, or React Query. |
| **Styling** | `StyleSheet.create` per file, minimal `src/theme/colors.ts` (`Colors`), inline color constants (`#007E3E`, `#3E3E3E`, `#787A76`, etc.), and `BricolageGrotesque` / `Manrope` fonts. |
| **HTTP / API Code** | `src/api/auth.ts` only — uses `fetch` with hardcoded `http://10.0.2.2:3000/api/v1` (Android) / `http://localhost:3000/api/v1` (iOS), 8s `AbortController` timeout, `sendOtp`, `verifyOtp`. Imported in `App.tsx:3` but **never called**. |
| **Installed Packages** | `@expo/vector-icons`, `@react-native-documents/picker`, `@react-navigation/native`, `@react-navigation/native-stack`, `lucide-react-native`, `react`, `react-native`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`. *(Missing: token secure storage, image picker, file download/sharing, AsyncStorage, NetInfo, env config.)* |
| **Folder Layout** | `App.tsx`, `src/api/`, `src/i18n/`, `src/theme/`, `src/views/components/`, `src/views/screens/{Common,Customer,Vendor}/`. Empty folders: `src/controllers/`, `src/models/`, `src/navigation/`, `src/services/`, `src/utils/`. |

---

## 2. Screen-by-Screen Audit & Endpoint Map

### A. Common Screens (`src/views/screens/Common/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Common/OnboardingScreen.tsx` | `LANGUAGES` (15 languages) | Select language, Continue, Back | `GET /public/settings` (optional language sync) | R1 | Partial (local `LanguageContext` only) |
| `src/views/screens/Common/SplashScreen.tsx` | Static marketing copy | Tap "Get Started" | `GET /public/settings` (bootstrap/session check) | R1 | Not wired |
| `src/views/screens/Common/LoginScreen.tsx` | Placeholder `+91-7458347582` | Enter 10-digit phone, Continue; Google/Apple buttons (dismiss keyboard only) | `POST /auth/send-otp` | R1 | Not wired |
| `src/views/screens/Common/VerificationScreen.tsx` | `DIGIT_COUNT = 4`, `DEMO_OTP = '1111'`, fallback `+91-7458347582` | Enter 4-digit OTP, Verify & Proceed, Resend OTP (plain `<Text>`, no `onPress`) | `POST /auth/verify-otp`, `POST /auth/send-otp` (resend), `GET /public/settings` (OTP length) | R1 | Not wired |
| `src/views/screens/Common/JoinAsScreen.tsx` | Hardcoded `'customer' \| 'vendor'` | Select role, Continue, Back | `POST /auth/select-role` (or `POST /auth/register` / role setup) | R1 | Not wired |

### B. Customer Core & Profile Screens (`src/views/screens/Customer/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Customer/CreateProfileScreen.tsx` | None (empty state; `phoneNumber` prop unused) | Toggle `'individual' \| 'company'`, fill profile/GST/address, Continue | `POST /customer/profile` (or `PUT /customer/profile`) | R2 | Not wired |
| `src/views/screens/Customer/CustomerDashboardScreen.tsx` | `STATS`, `ACTIVE_PROJECTS`, `MILESTONE`, `"Welcome Back, Chandra"`, Unsplash avatar, `PM-SURYA GHAR` `₹78,000` | Bell (notifications), Post Requirement, FAB, bottom nav ("View all", cards, "Pay Now" have no `onPress`) | `GET /customer/dashboard`, `GET /requirements`, `GET /projects`, `GET /notifications/unread-count` | R3 | Not wired |
| `src/views/screens/Customer/NotificationsScreen.tsx` | `NOTIFICATIONS` (5 items, `n3`/`n4` duplicated), `FILTERS` | Filter `all \| unread`, Back (cards not tappable) | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` | R17 | Not wired |
| `src/views/screens/Customer/CustomerProfileScreen.tsx` | Default Unsplash avatar, fallback `'Customer'`, static menu lists | Open sub-screens, Switch to Vendor, Log Out, bottom nav | `GET /customer/profile`, `POST /auth/logout`, `POST /auth/switch-role` | R2 | Partial (local callbacks) |
| `src/views/screens/Customer/PersonalInformationScreen.tsx` | `SAMPLE_AVATARS` (4 Unsplash URLs) | Pick avatar, edit name/email/phone, Save Changes | `GET /customer/profile`, `PUT /customer/profile`, `POST /files/upload` (avatar) | R2 | Partial (local `onSave` callback) |
| `src/views/screens/Customer/LanguageScreen.tsx` | Wrapper around `OnboardingScreen` | Select language, Continue | Local `LanguageContext` (+ optional `PUT /customer/profile`) | R1 | Partial (local context) |
| `src/views/screens/Customer/DisputesScreen.tsx` | `DISPUTES_DATA` (7 items, `ZBE-98201` etc.) | Filter `open \| closed`, open `DisputeDetailsScreen` | `GET /issues` (disputes) | R12 | Not wired |
| `src/views/screens/Customer/DisputeDetailsScreen.tsx` | Default props (`DSP-09397`, lorem ipsum, `invoice.pdf`, `site-photo.jpg`) | More menu, View Project Details, Resolve Dispute, Need Help | `GET /issues/:id`, `PATCH /issues/:id/resolve`, `GET /files/:folder/:filename` | R12 | Not wired |
| `src/views/screens/Customer/DefectLiabilityPeriodScreen.tsx` | `DEFAULT_ITEMS` (4 items); passes hardcoded props to `ServiceRequestDetailsScreen` | Tabs `request_raised \| closed`, Raise Service Request, View Details | `GET /dlp/requests` | R14 | Not wired |
| `src/views/screens/Customer/RaiseServiceRequestScreen.tsx` | `DEFAULT_PROJECTS` (4 projects) | Select project -> Step 2 | `GET /projects` (eligible DLP projects) | R14 | Not wired |
| `src/views/screens/Customer/RaiseServiceRequestStep2Screen.tsx` | `REPORT_REASONS` (8), mock fallback filenames | Select reason, enter description, pick files, Submit | `POST /dlp/requests` (multipart or with `files`) | R14 | Not wired |
| `src/views/screens/Customer/ServiceRequestDetailsScreen.tsx` | Default props (`DSP-09397`, lorem ipsum, `invoice.pdf`, `site-photo.jpg`) | More menu, Need Help | `GET /dlp/requests/:id`, `GET /files/:folder/:filename` | R14 | Not wired |
| `src/views/screens/Customer/HelpSupportChatScreen.tsx` | `userName = 'Chandra'`, 2 messages, 800ms fake AI reply | Send message | `GET /support/tickets`, `POST /support/messages` (or `/support`) | R13 | Not wired |
| `src/views/screens/Customer/ContactUsScreen.tsx` | Static success copy | Enter subject/description, Submit | `POST /support/contact` (or `POST /support/tickets`) | R13 | Not wired |
| `src/views/screens/Customer/TermsAndConditionsScreen.tsx` | 3 Lorem Ipsum paragraphs | Back | `GET /public/terms` (or `GET /public/settings`) | R1 | Not wired |
| `src/views/screens/Customer/ChatScreen.tsx` | `CHAT_ITEMS` (7 vendor threads) | Search, filter `All \| Awaiting Bids \| Ongoing \| Completed`, open chat | `GET /chat/conversations` | R8 | Not wired |
| `src/views/screens/Customer/ChatConversationScreen.tsx` | Hardcoded vendor `'GreenPower India'`, `'₹2.72 L'`, 2 messages, spec badges | Expand estimate, Finalize Vendor, attach file, Send | `GET /chat/conversations/:id/messages`, `POST /chat/conversations/:id/messages`, `POST /files/upload` | R8 | Not wired |

### C. Customer Post Requirement (`src/views/screens/Customer/PostProjectCapacity/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Customer/PostProjectCapacity/LocationScreen.tsx` | `PROPERTY_TYPES`, `SYSTEM_TYPES` | Enter title, select property & system types, Continue | Local wizard step -> `POST /requirements` | R4 | Partial (form state) |
| `src/views/screens/Customer/PostProjectCapacity/CapacityScreen.tsx` | `CAPACITIES = [1..10]` | Select `known \| unknown`, wheel capacity, Continue | `GET /public/settings` (assessment fee if unknown) | R4 | Partial (form state) |
| `src/views/screens/Customer/PostProjectCapacity/ProjectLocation.tsx` | SVG `MapPreview` | Use current location (sets static text) or type address, Continue | Local wizard step (geocoding/address) | R4 | Partial (form state) |
| `src/views/screens/Customer/PostProjectCapacity/ProjectPhotoScreen.tsx` | None | Pick PDF/images (max 10MB), enter notes, Continue | `POST /requirements` (multipart) or `POST /files/upload` | R4 | Partial (picker only) |
| `src/views/screens/Customer/PostProjectCapacity/ProjectRequirements.tsx` | Fallback strings if `data` missing | Edit sections, Post Project | `POST /requirements` | R4 | Not wired |
| `src/views/screens/Customer/PostProjectCapacity/PayFeesScreen.tsx` | `DEFAULT_DOCUMENTS`, `DEFAULT_NOTES`, `amount = '200'` | Edit sections, Pay Now | `GET /public/settings` (fee), `POST /payments/requirement-fee` (or `/payments/initiate`) | R4 / R9 | Not wired |
| `src/views/screens/Customer/PostProjectCapacity/PaymentSuccessScreen.tsx` | Static success copy | Explore Zero Bill Energy | Navigation callback | R4 | Done (UI-only) |
| `src/views/screens/Customer/PostProjectCapacity/UnderReview.tsx` | Static under-review copy | Explore Zero Bill Energy | Navigation callback | R4 | Done (UI-only) |
| `src/views/screens/Customer/PostProjectCapacity/ProjectAddedSuccessScreen.tsx` | Static copy | Post Project for Contract | Navigation callback | R15 | Done (UI-only) |
| `src/views/screens/Customer/PostProjectCapacity/postRequirementShared.tsx` | Shared layout/keyboard hook | — | — | — | Shared helper |

### D. Customer My Project & Bids (`src/views/screens/Customer/My Project/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Customer/My Project/RequestScreen.tsx` | `PROJECTS_DATA` | Filter tabs (`All`, `Pending`, `Awaiting Bids`, `Ongoing`, `Completed`, `Cancelled`), search, open project | `GET /requirements`, `GET /projects` | R5 | Not wired |
| `src/views/screens/Customer/My Project/PendingScreen.tsx` | Mock pending list | Search, filter, open `ProjectDetailsScreen` | `GET /requirements?status=pending` | R5 | Not wired |
| `src/views/screens/Customer/My Project/AwaitingBidsScreen.tsx` | Mock awaiting bids list (`₹12,48,000` etc.) | Search, filter, open `BidsReceivedScreen` | `GET /requirements?status=awaiting_bids` | R5 | Not wired |
| `src/views/screens/Customer/My Project/ongoingScreen.tsx` | Mock ongoing list | Search, filter, open `ProjectCompletedScreen` | `GET /projects?status=ongoing` | R7 | Not wired |
| `src/views/screens/Customer/My Project/completedScreen.tsx` | Mock completed list | Search, filter, open `ProjectFullyCompletedScreen` | `GET /projects?status=completed` | R7 | Not wired |
| `src/views/screens/Customer/My Project/CancelledScreen.tsx` | Mock cancelled list | Search, filter, open `ProjectCancelledDetailsScreen` | `GET /projects?status=cancelled` / `GET /requirements?status=cancelled` | R5 / R7 | Not wired |
| `src/views/screens/Customer/My Project/ProjectDetailsScreen.tsx` | `DOCUMENTS` mock list | More sheet, Cancel Project, Raise Dispute, View Docs | `GET /requirements/:id` or `GET /projects/:id` | R5 / R7 | Not wired |
| `src/views/screens/Customer/My Project/ProjectCancelledDetailsScreen.tsx` | Mock cancelled details | More sheet, View Project Details | `GET /requirements/:id` / `GET /projects/:id` | R5 | Not wired |
| `src/views/screens/Customer/My Project/CancelProjectScreen.tsx` | `REASONS` list | Select reason, enter note, Cancel Project | `POST /requirements/:id/cancel` or `POST /projects/:id/cancel` | R5 | Not wired |
| `src/views/screens/Customer/My Project/BidsReceivedScreen.tsx` | `DEFAULT_SOLAR_BIDS`, `DEFAULT_AMC_BIDS`, hardcoded `Unlock all bids • ₹200` | Sort (`sortingScreen`), Unlock all bids | `GET /requirements/:id/bids`, `GET /public/settings` (unlock fee), `POST /payments/unlock-bids` | R6 | Not wired |
| `src/views/screens/Customer/My Project/UnlockBidsScreen.tsx` | `DEFAULT_BIDS` (4 unmasked bids) | Sort, View Profile, Finalize / Select Bid, Chat | `GET /requirements/:id/bids`, `POST /bids/:id/select` | R6 | Not wired |
| `src/views/screens/Customer/My Project/Confirm & ProceedScreen.tsx` | `DEFAULT_BID` (`SunGrid Power`, `₹2.72 L`) | Pay token / Confirm & Proceed | `POST /bids/:id/finalize`, `POST /payments/milestone` (or token payment) | R6 / R9 | Not wired |
| `src/views/screens/Customer/My Project/ConfirmProceedScreen.tsx` | Re-export of `Confirm & ProceedScreen.tsx` | — | — | — | Duplicate re-export |
| `src/views/screens/Customer/My Project/ProfileScreen.tsx` | `DEFAULT_REVIEWS`, `RATING_BREAKDOWN` | View vendor profile & reviews | `GET /vendor/:id/public` (or `/vendors/:id`), `GET /reviews/vendor/:id` | R6 / R11 | Not wired |
| `src/views/screens/Customer/My Project/sortingScreen.tsx` | Static sort options | Select sort option, Apply | Local sort / query param | R6 | Partial (callback) |
| `src/views/screens/Customer/My Project/ProjectCompletedScreen.tsx` | Mock ongoing milestones (`65%`, `ZBE-99201`), OTP display | Pay Now, Photos & Docs, Chat, Share, Download, Raise Dispute, Cancel | `GET /projects/:id`, `POST /payments/milestone`, `GET /completion/:projectId/otp` | R7 / R9 / R10 | Not wired |
| `src/views/screens/Customer/My Project/ProjectFullyCompletedScreen.tsx` | Mock completed project details | Photos & Docs, Rate Vendor, Raise Dispute, Raise DLP Request | `GET /projects/:id` | R7 / R11 | Not wired |
| `src/views/screens/Customer/My Project/PhotosAndDocumentsScreen.tsx` | `DOCUMENTS_DATA` | View/download project photos & docs | `GET /projects/:id/documents`, `GET /files/:folder/:filename` | R7 | Not wired |
| `src/views/screens/Customer/My Project/RateVendorScreen.tsx` | Default `'SolarTech Solutions'` | Select stars (1–5), enter review, Submit | `POST /reviews` | R11 | Not wired |
| `src/views/screens/Customer/My Project/RaiseDisputeScreen.tsx` | Mock reasons & `ZBE-99201` | Select reason, description, attach evidence, Submit | `POST /issues` | R12 | Not wired |
| `src/views/screens/Customer/My Project/DisputeSubmittedScreen.tsx` | Static success copy | Back to Project | Navigation callback | R12 | Done (UI-only) |
| `src/views/screens/Customer/My Project/RaiseDLPServiceRequestScreen.tsx` | Mock DLP reasons | Submit DLP request | `POST /dlp/requests` | R14 | Not wired |
| `src/views/screens/Customer/My Project/RecommendationScreen.tsx` | `TIMELINE_STEPS`, `REASSESSMENT_CHECKS` | View admin capacity assessment timeline | `GET /requirements/:id/recommendation` | R4 | Not wired |
| `src/views/screens/Customer/My Project/RequestReviewScreen.tsx` | Static request review copy | Back | `GET /requirements/:id` | R4 | Not wired |
| `src/views/screens/Customer/My Project/ProjectMoreSheet.tsx` | Modal action sheet | Action callbacks | — | — | Shared component |

### E. Customer Annual Maintenance (AMC) (`src/views/screens/Customer/Annual Maintenance/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Customer/Annual Maintenance/MaintenanceActive.tsx` | `CONTRACTS_DATA`, `AVATAR_1`, `AVATAR_2` | Switch tabs `pending \| active \| expired`, open contract, Post Contract | `GET /amc/contracts`, `GET /amc/requirements` | R15 | Not wired |
| `src/views/screens/Customer/Annual Maintenance/MaintenancePending.tsx` | `DEFAULT_PROJECTS` (4 projects) | Select project or add new project -> `PostContractStep2Screen` | `GET /projects` (or `GET /amc/eligible-projects`) | R15 | Not wired |
| `src/views/screens/Customer/Annual Maintenance/MaintenanceExpiredScreen.tsx` | `DEFAULT_EXPIRED_CONTRACTS` | Open `ContractDetailsScreen`, Post New Contract | `GET /amc/contracts?status=expired` | R15 | Not wired |
| `src/views/screens/Customer/Annual Maintenance/MintenanceExpired.tsx` | Re-export of `MaintenanceExpiredScreen.tsx` (typo filename) | — | — | — | Duplicate re-export |
| `src/views/screens/Customer/Annual Maintenance/PostContractScreen.tsx` | Re-export of `MaintenancePending.tsx` | — | — | — | Duplicate re-export |
| `src/views/screens/Customer/Annual Maintenance/PostContractStep2Screen.tsx` | `DURATION_OPTIONS` (`1..5 Years`) | Select duration, upload docs, enter notes, Submit | `POST /amc/requirements` | R15 | Not wired |
| `src/views/screens/Customer/Annual Maintenance/ContractDetailsScreen.tsx` | Defaults (`DSP-09397`, `Green Villa Rooftop`, `₹18,000/year`) | Schedule Visit, Renew Plan, Need Help | `GET /amc/contracts/:id` | R15 | Not wired |
| `src/views/screens/Customer/Annual Maintenance/ScheduleVisitScreen.tsx` | `REASON_OPTIONS` (5) | Select reason, description, upload photos, Submit | `POST /amc/contracts/:id/visits` | R15 | Not wired |
| `src/views/screens/Customer/Annual Maintenance/RenewContractScreen.tsx` | Default props (`DSP-09397`, `6/6`) | Select `same_vendor \| change_vendor`, Continue | `POST /amc/contracts/:id/renew` | R15 | Not wired |

### F. Vendor Onboarding, Profile & Core (`src/views/screens/Vendor/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Vendor/RoleScreen.tsx` | `ROLES` (`manufacturer \| distributor \| dealer \| epc`) | Select role, Continue | Local wizard -> `POST /vendor/onboarding` (or `PUT /vendor/profile`) | R2 | Partial (local callback) |
| `src/views/screens/Vendor/CompanyBusinessDetailsScreen.tsx` | Placeholders (`29ABCDE1234F1Z5`, etc.) | Fill 8 company/GST/address fields, Continue | `PUT /vendor/profile` / `POST /vendor/onboarding` | R2 | Partial (validates & emits) |
| `src/views/screens/Vendor/SelectSystemScreen.tsx` | `SYSTEMS` (6), default `['battery']` | Multi-select systems, Continue | `PUT /vendor/profile` | R2 | Partial (validates & emits) |
| `src/views/screens/Vendor/BusinessScreen.tsx` | Prefilled `GST_Certificate_2026.pdf` | Pick GST & PAN PDFs/images (<=10MB), Continue | `POST /vendor/kyc` (multipart) | R2 | Partial (picker only, no payload emitted) |
| `src/views/screens/Vendor/BankAccountScreen.tsx` | Placeholders (`768676767678`, etc.) | Enter bank details (IFSC regex), Continue | `POST /vendor/bank-accounts` | R2 | Partial (validates & emits) |
| `src/views/screens/Vendor/CompanyProfileScreen.tsx` | None | Pick logo (<=1MB), certs, up to 5 photos, Submit | `POST /vendor/profile` / `POST /files/upload` | R2 | Partial (picker only, no payload emitted) |
| `src/views/screens/Vendor/SubmittedScreen.tsx` | Static copy (`24-48 Hours`) | Auto-redirect after 2.8s, Explore Dashboard, Contact Support | Navigation callback | R2 | Partial (2.8s timer) |
| `src/views/screens/Vendor/VendorDashboardScreen.tsx` | `BID_PROFILES`, hardcoded `'SolarTech Solutions'`, `₹12,45,000`, `07` open bids, `05` active, `02` DLP, mock B2C/B2B cards | Toggle `B2C \| B2B`, bookmark bid, View All, View Details, Submit Bid, bottom nav | `GET /vendor/dashboard`, `GET /requirements/opportunities`, `GET /vendor/analytics` | R3 / R6 | Not wired |
| `src/views/screens/Vendor/VendorAccountScreen.tsx` | `ACCOUNT_ITEMS` (11), `LEGAL_ITEMS` (4) | Search options, navigate sub-screens, Switch to Customer, Log Out | `GET /vendor/profile`, `POST /auth/switch-role`, `POST /auth/logout` | R2 | Partial (callbacks) |
| `src/views/screens/Vendor/VendorCompanyInformationScreen.tsx` | Empty initial state | Edit 7 company fields, Save (`onSave` takes no payload) | `GET /vendor/profile`, `PUT /vendor/profile` | R2 | Partial (no payload emitted) |
| `src/views/screens/Vendor/VendorKycDocumentsScreen.tsx` | Prefilled `GST_Certificate_2026.pdf` | Pick GST/PAN, Save (`onSave` takes no payload) | `GET /vendor/kyc`, `POST /vendor/kyc` | R2 | Partial (no payload emitted) |
| `src/views/screens/Vendor/VendorEditProfileScreen.tsx` | `SERVICES` (6), `brand-leaf-logo.png` | Pick cert/photos, toggle services, Save (avatar camera btn unwired) | `GET /vendor/profile`, `PUT /vendor/profile` | R2 | Partial (no payload emitted) |
| `src/views/screens/Vendor/VendorLanguageScreen.tsx` | Wrapper around `OnboardingScreen` | Select language | Local `LanguageContext` | R1 | Done (wrapper) |
| `src/views/screens/Vendor/VendorManageAccountsScreen.tsx` | Uses `accounts` prop (mocked in `App.tsx`) | Add, Edit, Set Primary, Delete bank account | `GET /vendor/bank-accounts`, `PATCH /vendor/bank-accounts/:id/primary`, `DELETE /vendor/bank-accounts/:id` | R2 | Partial (prop-driven) |
| `src/views/screens/Vendor/VendorBankAccountDetailsScreen.tsx` | Placeholders | Add / Edit bank account, Save | `POST /vendor/bank-accounts`, `PUT /vendor/bank-accounts/:id` | R2 | Partial (emits payload) |
| `src/views/screens/Vendor/VendorMyReviewsScreen.tsx` | `RATING_ROWS`, `REVIEWS` (3 mock reviews) | Back only | `GET /reviews/me` (or `GET /vendor/reviews`) | R11 | Not wired |
| `src/views/screens/Vendor/VendorSavedBidsScreen.tsx` | `OPPORTUNITY_BIDS`, `AMC_BIDS`, `BID_PROFILES` | Tabs `opportunity \| amc`, toggle save, View Details, Submit Bid | `GET /vendor/saved-opportunities`, `POST /requirements/:id/save` (or `/bids/saved`) | R6 | Not wired |
| `src/views/screens/Vendor/VendorMyRevenueScreen.tsx` | `TRANSACTIONS` (4 identical `ZBE-99201` rows), `₹12,45,000` | Filter dropdown `month \| quarter \| all` | `GET /vendor/revenue`, `GET /payments/history` | R9 | Not wired |
| `src/views/screens/Vendor/VendorDlpRequestsScreen.tsx` | `DLP_REQUESTS` (4 items) | Tabs `new \| progress \| resolved`, View Details -> inline `DisputeDetailsScreen` | `GET /dlp/vendor/requests` | R14 | Not wired |
| `src/views/screens/Vendor/DlpSubmitApprovalScreen.tsx` | Fallback `dlp-resolution-*.jpg` | Pick docs, enter description, Submit | `POST /dlp/requests/:id/resolve` | R14 | Partial (emits payload) |
| `src/views/screens/Vendor/VendorChatScreen.tsx` | `CHAT_ITEMS` (4 mock chats) | Search, filter `All \| Ongoing \| Completed`, open chat | `GET /chat/conversations` | R8 | Not wired |
| `src/views/screens/Vendor/VendorChatConversationScreen.tsx` | Default `'Akash Sangwan'`, local `messages` | Send message (paperclip attach button unwired) | `GET /chat/conversations/:id/messages`, `POST /chat/conversations/:id/messages` | R8 | Not wired |
| `src/views/screens/Vendor/ExploreMarketplaceScreen.tsx` | `MARKETPLACE_POSTS` (3), `REASON_OPTIONS` (5), `'All(312)'`, `'My Posts (4)'` | Tabs `all \| mine`, like, edit/delete/report (all local) | `GET /b2b/posts`, `POST /b2b/posts/:id/like`, `DELETE /b2b/posts/:id`, `POST /issues` | R16 | Not wired |

### G. Vendor Opportunities & Projects (`src/views/screens/Vendor/My OpportunitiesVendor/` & `MyProjects/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/views/screens/Vendor/My OpportunitiesVendor/NewJobs.tsx` | `INITIAL_OPPORTUNITIES` (7), `AVATAR_URLS`, `'New (4)'` | Search, tabs `new_jobs \| amc`, filter chips, bookmark, View Details, Submit Bid | `GET /requirements/opportunities`, `POST /requirements/:id/bookmark` | R6 | Not wired |
| `src/views/screens/Vendor/My OpportunitiesVendor/AMC.tsx` | `AMC_OPPORTUNITIES` (5), `AVATAR_URLS` | Search, filter chips, bookmark, View Details, Submit Bid | `GET /amc/opportunities` | R15 | Not wired |
| `src/views/screens/Vendor/My OpportunitiesVendor/ReviewOpportunity.tsx` | Cape Town, `₹2.72 L`, `~₹78k`, `Adani 545W`, `AMC` defaults | Bookmark, Edit/Delete Bid, Report Project, Ask Question, Submit Bid | `GET /requirements/:id`, `DELETE /bids/:id` | R6 | Not wired |
| `src/views/screens/Vendor/My OpportunitiesVendor/SubmitBidScreen.tsx` | `PANEL_OPTIONS`, `INVERTER_OPTIONS`, `CABLE_OPTIONS`, `Rooftop_Solar_Photo_*.jpg` | Select specs, upload files, enter price/subsidy/EMI or AMC visits/monthly, Submit (`onSubmitSuccess` takes no args) | `POST /bids`, `PUT /bids/:id` | R6 | Not wired |
| `src/views/screens/Vendor/My OpportunitiesVendor/BidSubmittedSuccessScreen.tsx` | Static copy | Explore More Opportunities | Navigation callback | R6 | Done (UI-only) |
| `src/views/screens/Vendor/My OpportunitiesVendor/ReportProjectScreen.tsx` | `REASON_OPTIONS` (6), `'Rooftop Solar 5kW'` | Select reason, description, Submit (`onSubmitReport` takes no args) | `POST /issues` (or `POST /requirements/:id/report`) | R12 | Not wired |
| `src/views/screens/Vendor/MyProjects/Ongoing.tsx` | `SAMPLE_PROJECTS` (6), `'ongoingCount = 4'` | Search, tabs `new_jobs \| amc`, status `ongoing \| completed`, Select Project | `GET /projects?role=vendor` | R7 | Not wired |
| `src/views/screens/Vendor/MyProjects/VendorProjectDetailsScreen.tsx` | `DEFAULT_MILESTONES`, `COMPLETED_MILESTONES`, `MiniReceiptThumbnail` (`$2.5M` scam-template text), `ZBE-99201` | Upload Photo, Chat, Update Milestone Status, Raise Dispute | `GET /projects/:id`, `GET /projects/:id/milestones` | R7 | Not wired |
| `src/views/screens/Vendor/MyProjects/UpdateStatusScreen.tsx` | `ReceiptPreview` (`$2.5M`), `advanceTotal = 135000`, `ZBE-99201` | Toggle `full \| partial`, upload receipt, swipe to complete | `POST /projects/:id/milestones/:milestoneId/complete`, `POST /files/upload` | R7 / R9 | Not wired |
| `src/views/screens/Vendor/MyProjects/MilestoneCompletedScreen.tsx` | Default `'Milestone Completed'` | Go Back to Project | Navigation callback | R7 | Done (UI-only) |
| `src/views/screens/Vendor/MyProjects/SubmitForApprovalScreen.tsx` | Static checklist & tags | Upload Documents, Yes Continue, No | `POST /completion/:projectId/request` | R10 | Not wired |
| `src/views/screens/Vendor/MyProjects/CompletionOtpScreen.tsx` | Placeholder `'0'` x 4 | Enter 4-digit OTP, Verify (no validation or payload passed) | `POST /completion/:projectId/verify-otp`, `GET /public/settings` (OTP length) | R10 | Not wired |
| `src/views/screens/Vendor/MyProjects/VendorAMCProjectDetailsScreen.tsx` | `INITIAL_AMC_VISITS` (6), `MiniReceiptThumbnail`, Cape Town, `AMC-2025-0042` | Schedule Visit, Update Visit Status, Chat, Raise Dispute | `GET /amc/contracts/:id` | R15 | Not wired |
| `src/views/screens/Vendor/MyProjects/VendorAMCScheduleVisitScreen.tsx` | `VISIT_REASONS` (5), `AMC-2025-0042` | Select reason, description, pick photos, Submit | `POST /amc/contracts/:id/visits` | R15 | Partial (emits payload) |
| `src/views/screens/Vendor/MyProjects/VendorAMCUpdateVisitStatusScreen.tsx` | `nextDate = '26/09/2026'`, `ZBE-99201` | Pick next date, upload docs, note, Complete Visit | `PATCH /amc/visits/:visitId/complete` | R15 | Partial (emits payload) |
| `src/views/screens/Vendor/MyProjects/VendorAMCVisitDetailsScreen.tsx` | Hardcoded `'6/6 RECEIVED'`, `'₹4,000/mo'`, Cape Town | Back only (more button unwired) | `GET /amc/visits/:visitId` | R15 | Not wired |
| `src/views/screens/Vendor/MyProjects/VendorAMCVisitScheduledSuccessScreen.tsx` | Static copy | Go Back to Projects | Navigation callback | R15 | Done (UI-only) |

### H. Vendor B2B Screens (`src/views/screens/Vendor/B2B/`)

| Screen / File Path | Mock / Static Data Used | User Actions | Endpoint(s) Needed | Phase | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `B2B/VendorB2BDashboardScreen.tsx` | `BID_PROFILES`, mock B2B opps & marketplace posts | Switch to B2C, Post/Create modals (`onPostRequirement` unused; `sellSheetVisible` unreachable) | `GET /b2b/dashboard`, `GET /b2b/requirements`, `GET /b2b/posts` | R16 | Not wired |
| `B2B/B2BMessagesScreen.tsx` | `MESSAGES` (4 mock chats) | Tabs `opportunities \| requested` (don't filter), search, open chat | `GET /chat/conversations?type=b2b` | R8 / R16 | Not wired |
| `B2B/B2BChatDetailScreen.tsx` | `'Akash Sangwan'`, `'Battery Storage - 5kW'` | Send message (paperclip unwired) | `GET /chat/conversations/:id/messages`, `POST /chat/conversations/:id/messages` | R8 / R16 | Not wired |
| `B2B/B2BNotificationsScreen.tsx` | `NOTIFICATIONS` (5 items, #3 & #5 duplicated) | Filter `all \| unread` | `GET /notifications` | R17 | Not wired |
| `B2B/PostRequirement/PostRequirementStep1Screen.tsx` | `PRODUCT_OPTIONS` (5), label `'Step 1 of 4'` | Title + dynamic product/qty rows, Continue | Local wizard -> `POST /b2b/requirements` | R16 | Partial (emits payload) |
| `B2B/PostRequirement/PostRequirementStep2Screen.tsx` | Unsplash map, `'Sector 17, Chandigarh'`, label `'Step 2 of 3'` | Location input (no empty validation) | Local wizard | R16 | Partial (emits payload) |
| `B2B/PostRequirement/PostRequirementStep3Screen.tsx` | Fallback `'Requirement_Specs.pdf'` | Pick doc, notes, Continue | `POST /files/upload` / `POST /b2b/requirements` | R16 | Partial (emits payload) |
| `B2B/PostRequirement/CreateAvailableWantedPostScreen.tsx` | Fallback `'Product_Details.pdf'` | Toggle `Available \| Wanted`, location, doc, notes, Continue | `POST /b2b/posts` | R16 | Partial (emits payload) |
| `B2B/PostRequirement/PostRequirementReviewScreen.tsx` | Hardcoded Cape Town, lorem ipsum, `'site_photo_1'` | Edit sections, Post Project / Requirement | `POST /b2b/requirements` or `POST /b2b/posts` | R16 | Not wired |
| `B2B/PostRequirement/PostUnderReviewScreen.tsx` | Static copy | Go Home | Navigation callback | R16 | Done (UI-only) |
| `B2B/MarketplaceOpportunities/MyMarketplaceScreen.tsx` | `OPPORTUNITIES` (4), hardcoded `'New (4)'` | Tabs `new \| requests`, filters, search, View/Submit/Completed/Cancelled | `GET /b2b/requirements`, `GET /b2b/my-requirements` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BReviewOpportunityScreen.tsx` | `REPORT_REASONS` (4), Cape Town, `A*****h` | Bookmark, local report form, Submit Bid | `GET /b2b/requirements/:id`, `POST /issues` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BSubmitBidScreen.tsx` | `PANEL_BRANDS`, `INVERTER_BRANDS`, hardcoded `₹66,0000` | Select brands, prices, upload doc, Submit (no payload passed) | `POST /b2b/bids` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BBidSubmittedSuccessScreen.tsx` | Static copy | Explore More | Navigation callback | R16 | Done (UI-only) |
| `B2B/MarketplaceOpportunities/B2BPendingReviewScreen.tsx` | `₹2.72 L`, `APPROVAL PENDING`, Cape Town | Edit Bid, Delete Bid (calls `onBack` only) | `GET /b2b/bids/:id`, `DELETE /b2b/bids/:id` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BBidsReceivedScreen.tsx` | `BIDS` (3), `SORT_OPTIONS` | Sort modal, View Details, Finalize Vendor, Chat (no bid ID passed) | `GET /b2b/requirements/:id/bids` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BReviewBidDetailsScreen.tsx` | `SunGrid Power`, `+917987XXXXXX`, `₹2.72 L` | Ask Question, Finalize Vendor | `GET /b2b/bids/:id` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BFinalizeVendorScreen.tsx` | Static `'5% Platform Discount'` / `'No Platform Fees'` | Proceed on Zero Bills / Continue Outside Zero Bills | `POST /b2b/bids/:id/finalize` | R16 | Partial (callbacks) |
| `B2B/MarketplaceOpportunities/B2BVendorContactRequestedScreen.tsx` | Static WhatsApp copy | Post More Requirements | Navigation callback | R16 | Done (UI-only) |
| `B2B/MarketplaceOpportunities/B2BConfirmAndProceedScreen.tsx` | `SunGrid Power`, `₹2,72,000`, `-₹13,600 (5%)`, `₹2,58,400` | Pay Now | `POST /b2b/payments/initiate` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BPaymentSuccessScreen.tsx` | Hardcoded `₹2,58,000` | Go Back to Vendor | Navigation callback | R16 | Partial (hardcoded amount) |
| `B2B/MarketplaceOpportunities/B2BProjectCompletedScreen.tsx` | `#T5646546489`, `₹2,58,400`, `+917987553507` | Chat (modal items & copy icon unwired) | `GET /b2b/projects/:id` | R16 | Not wired |
| `B2B/MarketplaceOpportunities/B2BProjectCancelledScreen.tsx` | `14 September 2026 • Chandigarh`, Cape Town | Back only | `GET /b2b/requirements/:id` | R16 | Not wired |
| `B2B/MyProject/B2BMyProjectsScreen.tsx` | 2 hardcoded cards (`opportunities \| requested`) | Tabs, search (unused), open project | `GET /b2b/projects` | R16 | Not wired |
| `B2B/MyProject/B2BOpportunityCompletedScreen.tsx` | `SunGrid Power`, `₹2.72 L`, `Akash Sangwan` | Check Revenue, Raise Dispute (modal `'View Project Details'` misrouted to `onRaiseDispute`) | `GET /b2b/projects/:id` | R16 | Not wired |
| `B2B/MyProject/B2BRaiseDisputeScreen.tsx` | `DISPUTE_REASONS`, `ZBE-99201`, mock `'evidence_photo.jpg'` | Select reason, description, attach (stubbed), Submit | `POST /issues` | R12 / R16 | Not wired |
| `B2B/MyProject/B2BDisputeSubmittedScreen.tsx` | Static copy | Back to Project | Navigation callback | R12 | Done (UI-only) |

---

## 3. Reusable Components Inventory

| Category | Available in Codebase? | Notes |
| :--- | :--- | :--- |
| **Buttons** | Yes | `src/views/components/common/AppButton.tsx` (green pill `#007E3E`, no `loading` / `disabled` prop yet) |
| **File Upload** | Yes | `src/views/components/common/AppUploadBox.tsx` (uses `@react-native-documents/picker`; has mock fallback in `catch`) |
| **Brand Logo** | Yes | `src/views/components/BrandLogo.tsx` |
| **More Action Sheet** | Partial | `src/views/screens/Customer/My Project/ProjectMoreSheet.tsx` (Customer My Project only; other screens inline `<Modal>`) |
| **Loading State / Spinner** | **Missing** | Zero `ActivityIndicator` usages in `src/` |
| **Empty State** | **Missing** | No shared empty state component |
| **Error State (with Retry)** | **Missing** | No shared error/retry component |
| **Toast / Banner** | **Missing** | Only `Alert.alert` in 4 files |
| **Confirm Modal** | **Missing** | Delete/cancel confirmations are inlined per screen |
| **Paginated / Refreshable List** | **Missing** | Zero `FlatList`, `SectionList`, or `RefreshControl` usages in `src/` (all lists use `ScrollView` + `.map()`) |
| **Protected AuthImage** | **Missing** | All images use plain `<Image>` with local assets or Unsplash URLs |

---

## 4. UI Gaps (API Features Without Screen or Control)

1. **Ads / Banners (`ads.js`)**: No banner/ad carousel or ad click/impression handling on Customer or Vendor dashboards.
2. **Pull-to-Refresh & Pagination**: No `RefreshControl` or `onEndReached` pagination on any list screen (`RequestScreen`, `NewJobs`, `MyMarketplaceScreen`, `NotificationsScreen`, `ChatScreen`, etc.).
3. **Resend OTP Action**: `VerificationScreen.tsx` renders `"Resend OTP"` as plain `<Text>` without `onPress` or countdown timer.
4. **Notification Mark-as-Read**: `NotificationsScreen.tsx` and `B2BNotificationsScreen.tsx` render non-interactive `<View>` cards; no tap-to-mark-read or "Mark all read" control.
5. **Social Login Buttons**: `LoginScreen.tsx` Google/Apple buttons only call `Keyboard.dismiss()`.
6. **Dashboard Interactive Links**: `CustomerDashboardScreen.tsx` `"View all"`, project cards, and `"Pay Now"` have no `onPress` handlers.
7. **Chat Attachments (Vendor & B2B)**: `VendorChatConversationScreen.tsx` and `B2BChatDetailScreen.tsx` have `Paperclip` buttons with no `onPress`.
8. **Submit Loading / Disabled State**: `AppButton.tsx` and screen submit buttons lack `disabled` + `ActivityIndicator` while requests are in flight.
9. **Empty / Error / Retry Views**: Missing across all data-driven screens.

---

## 5. API Gaps (UI Screens / Fields Without Clear Backend Mapping)

1. **B2B `"Available" / "Wanted"` Marketplace Posts & Likes (`ExploreMarketplaceScreen.tsx`, `CreateAvailableWantedPostScreen.tsx`)**: Verify exact `/b2b` endpoints for creating/listing/liking/deleting Available/Wanted posts vs B2B requirements.
2. **Customer Dashboard Aggregate Stats (`CustomerDashboardScreen.tsx`)**: `Saved this year`, `CO₂ Saved`, `Saved in 25 yrs` — confirm if `GET /customer/dashboard` returns these or if they are static/derived.
3. **Vendor Analytics (`VendorDashboardScreen.tsx`)**: `Win Rate (56%)`, `Response Rate (94%)`, `Bids Submitted (24)` — confirm exact `/vendor/dashboard` response fields.
4. **Customer `HelpSupportChatScreen.tsx` (AI vs Support Ticket)**: UI simulates an AI chat reply; confirm whether `/support` exposes a chat/ticket thread or only ticket creation.
5. **Vendor `SubmitForApprovalScreen.tsx` Checklist**: Static 3-item checklist before OTP; confirm if it maps to a completion request endpoint or is purely informational.

---

## 6. Field Name, Status & Value Mismatches (UI vs API Rules)

| Area | UI Value / Behavior | API Rule / Requirement |
| :--- | :--- | :--- |
| **API Base URL** | `src/api/auth.ts` hardcodes `10.0.2.2:3000` / `localhost:3000` | Must use `EXPO_PUBLIC_API_URL = https://zbe-api.onrender.com/api/v1` (via env/config, never hardcoded) |
| **Token Storage** | Not implemented | Must use secure storage (`zbe_access`, `zbe_refresh`, `zbe_login_token`) — note app is **bare RN**, not Expo (`react-native-keychain` or `expo-secure-store` via Expo modules) |
| **OTP Length** | Hardcoded 4 digits + `DEMO_OTP = '1111'` in `VerificationScreen.tsx` and 4 boxes in `CompletionOtpScreen.tsx` | Must come from `GET /public/settings` |
| **Fees & Discounts** | Hardcoded `₹200` in `PayFeesScreen.tsx` & `BidsReceivedScreen.tsx`; hardcoded `5%` discount (`₹2,72,000` -> `₹2,58,400`, but `B2BPaymentSuccessScreen` says `₹2,58,000`) | All fees, unlock fee, expiry values must come from `GET /public/settings` |
| **Money Formatting** | Mix of `₹2.72 L`, `₹12,48,000`, `Rs.`, and `$2,500,000.00` (in `MiniReceiptThumbnail` / `ReceiptPreview`) | Format consistently with INR util (`Rs. 1,23,456` or project convention); never do float math |
| **Payload Passing** | `VendorCompanyInformationScreen`, `VendorKycDocumentsScreen`, `VendorEditProfileScreen`, `SubmitBidScreen`, `B2BSubmitBidScreen`, `ReportProjectScreen`, `B2BRaiseDisputeScreen` invoke `onSave`/`onSubmit` with **no arguments** | Must pass form state / FormData to service calls |
| **Placeholder Copy** | `Cape Town`, `California`, `Texas`, `New York`, `Lorem ipsum`, `"Hello Mrs. Christy Brecueil..."` in receipt previews, `"Chandra"` / `"Akash Sangwan"` | Replace with real API data |
| **Duplicate / Misrouted** | `ConfirmProceedScreen.tsx` / `MintenanceExpired.tsx` / `PostContractScreen.tsx` re-exports; `B2BOpportunityCompletedScreen` routes `'View Project Details'` to `onRaiseDispute`; `VendorB2BDashboardScreen` routes `'Post Your Requirement'` to `onCreateAvailableWanted` | Fix routing when wiring |
