
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { isApiError } from './src/api/errors';
import type { MeData, NextStep, UserRole } from './src/api/auth';
import {
  AuthProvider,
  AuthStatus,
  getAuthErrorMessage,
  useAuth,
} from './src/controllers/AuthContext';
import { ChatProvider } from './src/controllers/ChatContext';
import {
  SettingsProvider,
  useSettings,
} from './src/controllers/SettingsContext';
import { LanguageProvider, useLanguage } from './src/i18n/LanguageContext';
import {
  createRequirement,
  formatSolutionTypesLabel,
  getRequirementActionErrorMessage,
  mapRequirement422ToStep,
  REQUIREMENT_DRAFT_KEY,
  RequirementDetail,
  requirementToDraft,
  RequirementWizardDraft,
  RequirementWizardStep,
  toApiSolutionTypes,
  updateRequirement,
} from './src/api/requirements';
import {
  getStorageJson,
  removeStorageItem,
  setStorageJson,
} from './src/utils/storage';
import { clearCustomerCache } from './src/api/customer';
import { paymentGateway } from './src/api/paymentGateway';
import { getPaymentErrorMessage } from './src/api/payments';
import {
  clearVendorCache,
  getVendorStatus,
  resolveVendorOnboardingStep,
} from './src/api/vendor';
import {
  type AppScreen,
  PUBLIC_SCREENS,
  resolveGuardedScreen,
  routeForAuthSession,
} from './src/controllers/authNavigation';

export { resolveGuardedScreen, routeForAuthSession };

// Common Screens
import OnboardingScreen from './src/views/screens/Common/OnboardingScreen';
import SplashScreen from './src/views/screens/Common/SplashScreen';
import LoginScreen from './src/views/screens/Common/LoginScreen';
import VerificationScreen from './src/views/screens/Common/VerificationScreen';
import JoinAsScreen from './src/views/screens/Common/JoinAsScreen';

// Vendor Screens
import RoleScreen from './src/views/screens/Vendor/RoleScreen';
import CompanyBusinessDetailsScreen from './src/views/screens/Vendor/CompanyBusinessDetailsScreen';
import SelectSystemsScreen from './src/views/screens/Vendor/SelectSystemScreen';
import BusinessScreen from './src/views/screens/Vendor/BusinessScreen';
import BankAccountScreen from './src/views/screens/Vendor/BankAccountScreen';
import CompanyProfileScreen from './src/views/screens/Vendor/CompanyProfileScreen';
import SubmittedScreen from './src/views/screens/Vendor/SubmittedScreen';
import VendorDashboardScreen from './src/views/screens/Vendor/VendorDashboardScreen';
import ExploreMarketplaceScreen from './src/views/screens/Vendor/ExploreMarketplaceScreen';
import PostRequirementStep1Screen from './src/views/screens/Vendor/B2B/PostRequirement/PostRequirementStep1Screen';
import PostRequirementStep2Screen from './src/views/screens/Vendor/B2B/PostRequirement/PostRequirementStep2Screen';
import PostRequirementStep3Screen from './src/views/screens/Vendor/B2B/PostRequirement/PostRequirementStep3Screen';
import PostRequirementReviewScreen from './src/views/screens/Vendor/B2B/PostRequirement/PostRequirementReviewScreen';
import PostUnderReviewScreen from './src/views/screens/Vendor/B2B/PostRequirement/PostUnderReviewScreen';
import CreateAvailableWantedPostScreen from './src/views/screens/Vendor/B2B/PostRequirement/CreateAvailableWantedPostScreen';
import MyMarketplaceScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/MyMarketplaceScreen';
import B2BReviewOpportunityScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BReviewOpportunityScreen';
import B2BSubmitBidScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BSubmitBidScreen';
import B2BBidSubmittedSuccessScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BBidSubmittedSuccessScreen';
import B2BPendingReviewScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BPendingReviewScreen';
import B2BBidsReceivedScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BBidsReceivedScreen';
import B2BReviewBidDetailsScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BReviewBidDetailsScreen';
import B2BFinalizeVendorScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BFinalizeVendorScreen';
import B2BVendorContactRequestedScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BVendorContactRequestedScreen';
import B2BConfirmAndProceedScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BConfirmAndProceedScreen';
import B2BPaymentSuccessScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BPaymentSuccessScreen';
import B2BProjectCompletedScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BProjectCompletedScreen';
import B2BProjectCancelledScreen from './src/views/screens/Vendor/B2B/MarketplaceOpportunities/B2BProjectCancelledScreen';
import B2BMyProjectsScreen from './src/views/screens/Vendor/B2B/MyProject/B2BMyProjectsScreen';
import B2BOpportunityCompletedScreen from './src/views/screens/Vendor/B2B/MyProject/B2BOpportunityCompletedScreen';
import B2BRaiseDisputeScreen from './src/views/screens/Vendor/B2B/MyProject/B2BRaiseDisputeScreen';
import B2BDisputeSubmittedScreen from './src/views/screens/Vendor/B2B/MyProject/B2BDisputeSubmittedScreen';
import B2BMessagesScreen from './src/views/screens/Vendor/B2B/B2BMessagesScreen';
import B2BChatDetailScreen from './src/views/screens/Vendor/B2B/B2BChatDetailScreen';
import B2BNotificationsScreen from './src/views/screens/Vendor/B2B/B2BNotificationsScreen';
import VendorChatScreen from './src/views/screens/Vendor/VendorChatScreen';
import VendorAccountScreen from './src/views/screens/Vendor/VendorAccountScreen';
import VendorCompanyInformationScreen from './src/views/screens/Vendor/VendorCompanyInformationScreen';
import VendorKycDocumentsScreen from './src/views/screens/Vendor/VendorKycDocumentsScreen';
import VendorEditProfileScreen from './src/views/screens/Vendor/VendorEditProfileScreen';
import VendorLanguageScreen from './src/views/screens/Vendor/VendorLanguageScreen';
import VendorMyReviewsScreen from './src/views/screens/Vendor/VendorMyReviewsScreen';
import VendorManageAccountsScreen from './src/views/screens/Vendor/VendorManageAccountsScreen';
import VendorSavedBidsScreen from './src/views/screens/Vendor/VendorSavedBidsScreen';
import VendorMyRevenueScreen from './src/views/screens/Vendor/VendorMyRevenueScreen';
import VendorDlpRequestsScreen from './src/views/screens/Vendor/VendorDlpRequestsScreen';
import VendorBankAccountDetailsScreen, {
  type BankAccount,
} from './src/views/screens/Vendor/VendorBankAccountDetailsScreen';
import NewJobsScreen from './src/views/screens/Vendor/My OpportunitiesVendor/NewJobs';
import ReviewOpportunityScreen from './src/views/screens/Vendor/My OpportunitiesVendor/ReviewOpportunity';
import SubmitBidScreen from './src/views/screens/Vendor/My OpportunitiesVendor/SubmitBidScreen';
import BidSubmittedSuccessScreen from './src/views/screens/Vendor/My OpportunitiesVendor/BidSubmittedSuccessScreen';
import ReportProjectScreen from './src/views/screens/Vendor/My OpportunitiesVendor/ReportProjectScreen';
import VendorMyProjectsScreen, { ProjectItem } from './src/views/screens/Vendor/MyProjects/Ongoing';
import VendorProjectDetailsScreen, { Milestone } from './src/views/screens/Vendor/MyProjects/VendorProjectDetailsScreen';
import UpdateStatusScreen from './src/views/screens/Vendor/MyProjects/UpdateStatusScreen';
import MilestoneCompletedScreen from './src/views/screens/Vendor/MyProjects/MilestoneCompletedScreen';
import SubmitForApprovalScreen from './src/views/screens/Vendor/MyProjects/SubmitForApprovalScreen';
import CompletionOtpScreen from './src/views/screens/Vendor/MyProjects/CompletionOtpScreen';
import VendorAMCProjectDetailsScreen from './src/views/screens/Vendor/MyProjects/VendorAMCProjectDetailsScreen';
import VendorAMCUpdateVisitStatusScreen from './src/views/screens/Vendor/MyProjects/VendorAMCUpdateVisitStatusScreen';
import VendorAMCScheduleVisitScreen from './src/views/screens/Vendor/MyProjects/VendorAMCScheduleVisitScreen';
import VendorAMCVisitScheduledSuccessScreen from './src/views/screens/Vendor/MyProjects/VendorAMCVisitScheduledSuccessScreen';

// Customer Screens
import CreateProfileScreen from './src/views/screens/Customer/CreateProfileScreen';
import DashboardScreen from './src/views/screens/Customer/CustomerDashboardScreen';
import NotificationsScreen from './src/views/screens/Customer/NotificationsScreen';
import RequestScreen from './src/views/screens/Customer/My Project/RequestScreen';
import DisputesScreen from './src/views/screens/Customer/DisputesScreen';
import PendingScreen from './src/views/screens/Customer/My Project/PendingScreen';
import OngoingScreen from './src/views/screens/Customer/My Project/ongoingScreen';
import CompletedScreen from './src/views/screens/Customer/My Project/completedScreen';
import CancelledScreen from './src/views/screens/Customer/My Project/CancelledScreen';
import ProjectCompletedScreen from './src/views/screens/Customer/My Project/ProjectCompletedScreen';
import ProjectDetailsScreen from './src/views/screens/Customer/My Project/ProjectDetailsScreen';
import CancelProjectScreen from './src/views/screens/Customer/My Project/CancelProjectScreen';
import ConfirmProceedScreen from './src/views/screens/Customer/My Project/Confirm & ProceedScreen';
import AwaitingBidsScreen from './src/views/screens/Customer/My Project/AwaitingBidsScreen';
import BidsReceivedScreen from './src/views/screens/Customer/My Project/BidsReceivedScreen';
import UnlockBidsScreen, { BidItem } from './src/views/screens/Customer/My Project/UnlockBidsScreen';
import ProfileScreen from './src/views/screens/Customer/My Project/ProfileScreen';
import RequestReviewScreen from './src/views/screens/Customer/My Project/RequestReviewScreen';
import RecommendationScreen from './src/views/screens/Customer/My Project/RecommendationScreen';
import LocationScreen, {
  RequirementSelection,
} from './src/views/screens/Customer/PostProjectCapacity/LocationScreen';

type VisitItem = {
  id: string;
  completed: boolean;
  subtitle?: string;
  statusBadge?: string;
};

const INITIAL_AMC_VISITS: VisitItem[] = [];
const SCHEDULED_AMC_VISITS: VisitItem[] = [];

function createEmptyRequirementDraft(): RequirementWizardDraft {
  return {
    mode: 'create',
    currentStep: 'postRequirement',
    title: '',
    propertyType: 'residential',
    systemTypes: ['solarBattery'],
    capacityOption: 'known',
    capacityKw: 3,
    state: '',
    city: '',
    area: '',
    pincode: '',
    lat: null,
    lng: null,
    locationMode: 'manual',
    timeline: '',
    financingRequired: false,
    purchaseModel: 'standard',
    searchRadius: null,
    notes: '',
    photos: [],
    electricityBills: [],
    updatedAt: Date.now(),
  };
}
import CapacityScreen from './src/views/screens/Customer/PostProjectCapacity/CapacityScreen';
import ProjectLocation from './src/views/screens/Customer/PostProjectCapacity/ProjectLocation';
import ProjectPhotoScreen from './src/views/screens/Customer/PostProjectCapacity/ProjectPhotoScreen';
import ProjectRequirementsScreen from './src/views/screens/Customer/PostProjectCapacity/ProjectRequirements';
import PayFeesScreen from './src/views/screens/Customer/PostProjectCapacity/PayFeesScreen';
import PaymentSuccessScreen from './src/views/screens/Customer/PostProjectCapacity/PaymentSuccessScreen';
import UnderReviewScreen from './src/views/screens/Customer/PostProjectCapacity/UnderReview';
import ChatScreen from './src/views/screens/Customer/ChatScreen';
import CustomerProfileScreen from './src/views/screens/Customer/CustomerProfileScreen';

// AppScreen moved to src/controllers/authNavigation.ts

const PREVIOUS_SCREEN: Record<AppScreen, AppScreen> = {
  onboarding: 'onboarding',
  splash: 'onboarding',
  login: 'splash',
  verification: 'login',
  joinAs: 'verification',

  // Vendor Flow
  role: 'joinAs',
  companyBusinessDetails: 'role',
  selectSystems: 'companyBusinessDetails',
  business: 'selectSystems',
  bankAccount: 'business',
  companyProfile: 'bankAccount',
  submitted: 'companyProfile',
  vendorDashboard: 'role',
  exploreMarketplace: 'vendorDashboard',
  b2bPostRequirement: 'vendorDashboard',
  b2bPostRequirementStep2: 'b2bPostRequirement',
  b2bPostRequirementStep3: 'b2bPostRequirementStep2',
  b2bPostRequirementReview: 'b2bPostRequirementStep3',
  b2bPostUnderReview: 'vendorDashboard',
  b2bCreateAvailableWanted: 'vendorDashboard',
  b2bPostRequirementReviewAvailable: 'b2bCreateAvailableWanted',
  b2bMyMarketplace: 'vendorDashboard',
  b2bReviewOpportunity: 'b2bMyMarketplace',
  b2bSubmitBid: 'b2bReviewOpportunity',
  b2bBidSubmittedSuccess: 'b2bMyMarketplace',
  b2bPendingReview: 'b2bMyMarketplace',
  b2bBidsReceived: 'b2bMyMarketplace',
  b2bReviewBidDetails: 'b2bBidsReceived',
  b2bFinalizeVendor: 'b2bBidsReceived',
  b2bVendorContactRequested: 'b2bFinalizeVendor',
  b2bConfirmAndProceed: 'b2bVendorContactRequested',
  b2bPaymentSuccess: 'b2bConfirmAndProceed',
  b2bProjectCompleted: 'b2bMyMarketplace',
  b2bProjectCancelled: 'b2bMyMarketplace',
  b2bMyProjects: 'b2bMyMarketplace',
  b2bOpportunityCompleted: 'b2bMyProjects',
  b2bRaiseDispute: 'b2bOpportunityCompleted',
  b2bDisputeSubmitted: 'b2bOpportunityCompleted',
  b2bMessages: 'b2bMyMarketplace',
  b2bChatDetail: 'b2bMessages',
  b2bNotifications: 'vendorDashboard',
  vendorChats: 'vendorDashboard',
  vendorAccount: 'vendorDashboard',
  vendorCompanyInformation: 'vendorAccount',
  vendorKycDocuments: 'vendorAccount',
  vendorEditProfile: 'vendorAccount',
  vendorLanguage: 'vendorAccount',
  vendorMyReviews: 'vendorAccount',
  vendorManageAccounts: 'vendorAccount',
  vendorSavedBids: 'vendorAccount',
  vendorMyRevenue: 'vendorAccount',
  vendorDlpRequests: 'vendorAccount',
  vendorDisputes: 'vendorAccount',
  vendorBankAccountDetails: 'vendorManageAccounts',
  myOpportunities: 'vendorDashboard',
  reviewOpportunity: 'myOpportunities',
  submitBid: 'reviewOpportunity',
  bidSubmittedSuccess: 'myOpportunities',
  reportProject: 'reviewOpportunity',
  vendorMyProjects: 'vendorDashboard',
  vendorProjectDetails: 'vendorMyProjects',
  vendorAmcProjectDetails: 'vendorMyProjects',
  vendorAmcScheduleVisit: 'vendorAmcProjectDetails',
  vendorAmcVisitScheduledSuccess: 'vendorAmcProjectDetails',
  vendorAmcUpdateVisitStatus: 'vendorAmcProjectDetails',
  vendorAmcVisitCompleted: 'vendorAmcProjectDetails',
  vendorUpdateStatus: 'vendorProjectDetails',
  milestoneCompleted: 'vendorProjectDetails',
  vendorSubmitApproval: 'vendorUpdateStatus',
  vendorCompletionOtp: 'vendorSubmitApproval',
  vendorProjectCompleted: 'vendorCompletionOtp',

  // Customer Flow
  profile: 'joinAs',
  dashboard: 'profile',
  notifications: 'dashboard',
  myProjects: 'dashboard',
  chats: 'dashboard',
  customerProfile: 'dashboard',
  pendingProjects: 'myProjects',
  awaitingBids: 'myProjects',
  ongoingProjects: 'myProjects',
  customerOngoingDetails: 'ongoingProjects',
  completedProjects: 'myProjects',
  cancelledProjects: 'myProjects',
  bidsReceived: 'awaitingBids',
  unlockBids: 'bidsReceived',
  confirmProceed: 'unlockBids',
  vendorProfile: 'unlockBids',
  projectDetails: 'pendingProjects',
  cancelProject: 'projectDetails',
  requestReview: 'myProjects',
  recommendation: 'myProjects',
  postRequirement: 'dashboard',
  capacity: 'postRequirement',
  projectLocation: 'capacity',
  projectPhotos: 'projectLocation',
  projectRequirements: 'projectPhotos',
  payFees: 'projectPhotos',
  paymentSuccess: 'payFees',
  underReview: 'projectRequirements',
};

// PUBLIC_SCREENS, CUSTOMER_SCREENS, VENDOR_SCREENS, resolveGuardedScreen, routeForAuthSession moved to src/controllers/authNavigation.ts

const INITIAL_PROJECT_MILESTONES: Milestone[] = [];

function AppContent() {
  const auth = useAuth();
  const settings = useSettings();
  const [screen, setScreenRaw] = useState<AppScreen>('onboarding');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAvatarUrl, setCustomerAvatarUrl] = useState<string | undefined>(
    undefined,
  );
  const prevAuthStatusRef = useRef<AuthStatus>(auth.status);

  const setScreen = useCallback(
    (next: AppScreen | ((prev: AppScreen) => AppScreen)) => {
      setScreenRaw((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        return resolveGuardedScreen(resolved, auth.status, auth.activeRole);
      });
    },
    [auth.status, auth.activeRole],
  );
  const [requirementSelection, setRequirementSelection] =
    useState<RequirementSelection | null>(null);
  const [capacityOption, setCapacityOption] = useState<'known' | 'unknown'>('known');
  const [capacityValue, setCapacityValue] = useState(3);
  const [reqDraft, setReqDraft] = useState<RequirementWizardDraft>(
    createEmptyRequirementDraft,
  );
  const [reqDraftLoaded, setReqDraftLoaded] = useState(false);
  const [reqSubmitLoading, setReqSubmitLoading] = useState(false);
  const [reqSubmitError, setReqSubmitError] = useState<string | null>(null);
  const [reqStepErrors, setReqStepErrors] = useState<{
    step: RequirementWizardStep;
    errors: Record<string, string>;
    message: string;
  } | null>(null);
  const [selectedRequirementId, setSelectedRequirementId] = useState<
    string | undefined
  >(undefined);
  const [selectedRequirementTitle, setSelectedRequirementTitle] = useState<
    string | undefined
  >(undefined);
  const [selectedVendor, setSelectedVendor] = useState<BidItem | null>(null);
  const [selectedVendorProfileId, setSelectedVendorProfileId] = useState<
    string | undefined
  >(undefined);
  const [selectedOngoingProject, setSelectedOngoingProject] = useState<{
    code: string;
    title: string;
    progressPercent: number;
  } | null>(null);
  const [selectedCancelProjectCode, setSelectedCancelProjectCode] = useState<
    string | undefined
  >(undefined);
  const [selectedDetailsProjectCode, setSelectedDetailsProjectCode] = useState<
    string | undefined
  >(undefined);
  const [selectedDetailsIsVendor, setSelectedDetailsIsVendor] = useState(false);
  const [projectDetailsPreviousScreen, setProjectDetailsPreviousScreen] = useState<AppScreen>('pendingProjects');
  const [cancelProjectPreviousScreen, setCancelProjectPreviousScreen] = useState<AppScreen>('bidsReceived');
  const [opportunityFilter, setOpportunityFilter] = useState<'All' | 'New' | 'Pending' | 'Won' | 'Lost'>('All');
  const [opportunityTab, setOpportunityTab] = useState<'new_jobs' | 'amc'>('new_jobs');
  const [selectedOpportunity, setSelectedOpportunity] = useState<any>(null);
  const [selectedVendorProject, setSelectedVendorProject] = useState<ProjectItem | null>(null);
  const [selectedVendorMilestone, setSelectedVendorMilestone] = useState<Milestone | null>(null);
  const [initialChatProjectCode, setInitialChatProjectCode] = useState<
    string | undefined
  >(undefined);
  const [vendorProjectDetailsPreviousScreen, setVendorProjectDetailsPreviousScreen] = useState<AppScreen>('vendorMyProjects');
  const [vendorRevenuePreviousScreen, setVendorRevenuePreviousScreen] = useState<AppScreen>('vendorAccount');
  const feePaymentKeyRef = useRef<string | null>(null);
  const pendingFeeRequirementIdRef = useRef<string | null>(null);
  const [vendorMyProjectsCategory, setVendorMyProjectsCategory] = useState<'new_jobs' | 'amc'>('new_jobs');
  const [updateStatusInitialStep, setUpdateStatusInitialStep] = useState<'upload' | 'paymentMode' | 'receipts' | 'allThreeCompleted'>('upload');
  const [projectMilestones, setProjectMilestones] = useState<Milestone[]>(INITIAL_PROJECT_MILESTONES);
  const [amcVisits, setAmcVisits] = useState<VisitItem[]>(INITIAL_AMC_VISITS);

  // Vendor linked bank accounts (hydrated from GET /vendor/bank-accounts)
  const [vendorBankAccounts, setVendorBankAccounts] = useState<BankAccount[]>([]);
  const [bankAccountEditorMode, setBankAccountEditorMode] = useState<
    'edit' | 'add'
  >('add');
  const [editingBankAccountId, setEditingBankAccountId] = useState<
    string | null
  >(null);

  const { setLanguage } = useLanguage();

  const resolveAndRouteVendor = useCallback(
    async (fallbackScreen: AppScreen) => {
      if (fallbackScreen !== 'role' && fallbackScreen !== 'vendorDashboard') {
        setScreenRaw(fallbackScreen);
        return;
      }
      try {
        const vStatus = await getVendorStatus();
        if (fallbackScreen === 'role') {
          setScreenRaw(resolveVendorOnboardingStep(vStatus));
        } else {
          setScreenRaw(
            vStatus.kycStatus === 'draft' &&
              (!vStatus.hasBusinessType || !vStatus.hasCompanyDetails)
              ? resolveVendorOnboardingStep(vStatus)
              : 'vendorDashboard',
          );
        }
      } catch {
        setScreenRaw(fallbackScreen);
      }
    },
    [],
  );

  // Hydrate requirement wizard draft (zbe_req_draft) when signed in as customer
  useEffect(() => {
    if (auth.status !== 'signedIn' || auth.activeRole !== 'customer') {
      return;
    }
    let active = true;
    getStorageJson<RequirementWizardDraft>(REQUIREMENT_DRAFT_KEY).then(
      saved => {
        if (!active) return;
        if (saved && typeof saved === 'object' && saved.mode === 'create') {
          setReqDraft(saved);
          setRequirementSelection({
            title: saved.title || '',
            propertyType: saved.propertyType ?? 'residential',
            systemTypes:
              saved.systemTypes?.length > 0
                ? saved.systemTypes
                : ['solarBattery'],
          });
          setCapacityOption(saved.capacityOption ?? 'known');
          setCapacityValue(saved.capacityKw ?? 3);
        }
        setReqDraftLoaded(true);
      },
    );
    return () => {
      active = false;
    };
  }, [auth.status, auth.activeRole]);

  // Autosave create-mode requirement draft
  useEffect(() => {
    if (
      !reqDraftLoaded ||
      reqDraft.mode !== 'create' ||
      auth.status !== 'signedIn' ||
      auth.activeRole !== 'customer'
    ) {
      return;
    }
    setStorageJson(REQUIREMENT_DRAFT_KEY, reqDraft).catch(() => {});
  }, [reqDraft, reqDraftLoaded, auth.status, auth.activeRole]);

  const updateReqDraft = useCallback(
    (patch: Partial<RequirementWizardDraft>) => {
      setReqDraft(prev => ({
        ...prev,
        ...patch,
        updatedAt: Date.now(),
      }));
    },
    [],
  );

  const openPostRequirementWizard = useCallback(async () => {
    setReqSubmitError(null);
    setReqStepErrors(null);
    if (reqDraft.mode === 'edit') {
      const saved = await getStorageJson<RequirementWizardDraft>(
        REQUIREMENT_DRAFT_KEY,
      );
      const next =
        saved && saved.mode === 'create'
          ? saved
          : createEmptyRequirementDraft();
      setReqDraft(next);
      setRequirementSelection({
        title: next.title || '',
        propertyType: next.propertyType ?? 'residential',
        systemTypes:
          next.systemTypes?.length > 0 ? next.systemTypes : ['solarBattery'],
      });
      setCapacityOption(next.capacityOption ?? 'known');
      setCapacityValue(next.capacityKw ?? 3);
      setScreen(next.currentStep || 'postRequirement');
      return;
    }

    const hasProgress = Boolean(
      reqDraft.title ||
        reqDraft.state ||
        reqDraft.city ||
        reqDraft.photos.length > 0 ||
        reqDraft.electricityBills.length > 0,
    );
    setScreen(hasProgress ? reqDraft.currentStep || 'postRequirement' : 'postRequirement');
  }, [reqDraft, setScreen]);

  const openPrefilledWizard = useCallback(
    (detail: RequirementDetail, mode: 'create' | 'edit') => {
      const next = requirementToDraft(detail, mode);
      setReqSubmitError(null);
      setReqStepErrors(null);
      setReqDraft(next);
      setRequirementSelection({
        title: next.title,
        propertyType: next.propertyType,
        systemTypes: next.systemTypes,
      });
      setCapacityOption(next.capacityOption);
      setCapacityValue(next.capacityKw);
      setScreen('postRequirement');
    },
    [setScreen],
  );

  const handleSubmitRequirement = useCallback(async () => {
    if (reqSubmitLoading) return;
    setReqSubmitLoading(true);
    setReqSubmitError(null);
    setReqStepErrors(null);

    try {
      const newPhotos = reqDraft.photos.filter(f => !f.isExisting);
      const newBills = reqDraft.electricityBills.filter(f => !f.isExisting);
      const payload = {
        title: reqDraft.title,
        propertyType: reqDraft.propertyType ?? 'residential',
        solutionTypes: toApiSolutionTypes(reqDraft.systemTypes),
        capacityKnown: reqDraft.capacityOption === 'known',
        capacityKw:
          reqDraft.capacityOption === 'known' ? reqDraft.capacityKw : undefined,
        state: reqDraft.state,
        city: reqDraft.city,
        area: reqDraft.area || undefined,
        pincode: reqDraft.pincode || undefined,
        lat: reqDraft.lat,
        lng: reqDraft.lng,
        timeline: reqDraft.timeline || undefined,
        financingRequired: reqDraft.financingRequired,
        purchaseModel: reqDraft.purchaseModel,
        searchRadius: reqDraft.searchRadius,
        notes: reqDraft.notes || undefined,
        photos: newPhotos,
        electricityBills: newBills,
      };

      const wasUnknown = reqDraft.capacityOption === 'unknown';
      const wasEdit = reqDraft.mode === 'edit';

      let saved: RequirementDetail | null = null;
      if (wasUnknown && !wasEdit && pendingFeeRequirementIdRef.current) {
        // Reuse already-created requirement ID on fee payment retry
      } else {
        saved =
          wasEdit && reqDraft.editingId
            ? await updateRequirement(reqDraft.editingId, payload)
            : await createRequirement(payload);
      }

      if (wasUnknown && !wasEdit) {
        const reqId = pendingFeeRequirementIdRef.current || saved?.id || '';
        pendingFeeRequirementIdRef.current = reqId;
        if (!feePaymentKeyRef.current) {
          feePaymentKeyRef.current = paymentGateway.createPaymentKey();
        }
        try {
          await paymentGateway.payFee(
            {
              feeType: 'capacity',
              requirementId: reqId,
            },
            { idempotencyKey: feePaymentKeyRef.current },
          );
          feePaymentKeyRef.current = null;
          pendingFeeRequirementIdRef.current = null;
        } catch (feeErr) {
          setReqSubmitError(getPaymentErrorMessage(feeErr));
          return;
        }
      }

      if (!wasEdit) {
        await removeStorageItem(REQUIREMENT_DRAFT_KEY);
      }
      const fresh = createEmptyRequirementDraft();
      setReqDraft(fresh);
      setRequirementSelection(null);
      setCapacityOption('known');
      setCapacityValue(3);

      if (wasEdit && saved) {
        setSelectedRequirementId(saved.id);
        setSelectedRequirementTitle(saved.title);
        setScreen('projectDetails');
      } else {
        setScreen(wasUnknown ? 'paymentSuccess' : 'underReview');
      }
    } catch (err) {
      if (isApiError(err) && err.status === 422) {
        const mapped = mapRequirement422ToStep(err);
        if (mapped.targetStep) {
          setReqStepErrors({
            step: mapped.targetStep,
            errors: mapped.stepErrors,
            message: mapped.generalMessage,
          });
          setScreen(mapped.targetStep);
        } else {
          setReqSubmitError(mapped.generalMessage);
        }
      } else {
        setReqSubmitError(getRequirementActionErrorMessage(err));
      }
    } finally {
      setReqSubmitLoading(false);
    }
  }, [reqDraft, reqSubmitLoading, setScreen]);

  // Sync user profile fields & handle session restore / auth:expired transitions
  useEffect(() => {
    const prev = prevAuthStatusRef.current;
    prevAuthStatusRef.current = auth.status;

    if (auth.status === 'signedIn') {
      if (auth.user) {
        setCustomerName((prev) => auth.user?.name || prev || '');
        setCustomerEmail((prev) => auth.user?.email || prev || '');
        setCustomerPhone((prev) => auth.user?.phone || prev || '');
        setCustomerAvatarUrl((prev) => auth.user?.avatarUrl || prev);
      }
      if (prev === 'loading') {
        const target = routeForAuthSession(
          auth.activeRole,
          auth.nextStep,
          auth.profileFlags,
        );
        if (auth.activeRole === 'vendor') {
          resolveAndRouteVendor(target);
        } else {
          setScreenRaw(target);
        }
      } else {
        setScreenRaw((cur) =>
          resolveGuardedScreen(cur, auth.status, auth.activeRole),
        );
      }
    } else if (auth.status === 'signedOut' && prev !== 'loading') {
      clearCustomerCache();
      clearVendorCache();
      setVendorBankAccounts([]);
      setSelectedRequirementId(undefined);
      setSelectedRequirementTitle(undefined);
      setReqSubmitError(null);
      setReqStepErrors(null);
      setReqDraftLoaded(false);
      setPhoneNumber('');
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setCustomerAvatarUrl(undefined);
      setScreenRaw((cur) => (PUBLIC_SCREENS.has(cur) ? cur : 'login'));
    }
  }, [auth.status, auth.user, auth.activeRole, auth.nextStep, auth.profileFlags, resolveAndRouteVendor]);

  const handleSendOtp = useCallback(
    async (number: string) => {
      if (loginLoading) return;
      setLoginLoading(true);
      setLoginError(null);
      try {
        await auth.sendOtp(number);
        setPhoneNumber(number);
        setOtpError(null);
        setScreenRaw('verification');
      } catch (err) {
        setLoginError(getAuthErrorMessage(err, 'login'));
      } finally {
        setLoginLoading(false);
      }
    },
    [auth, loginLoading],
  );

  const handleVerifyOtp = useCallback(
    async (otp: string) => {
      if (otpLoading) return;
      setOtpLoading(true);
      setOtpError(null);
      try {
        const res = await auth.verifyOtp(phoneNumber, otp);
        const roles = Array.isArray(res.roles) ? res.roles : [];
        if (!res.isNewUser && roles.length === 1) {
          const roleRes = await auth.selectRole(roles[0]);
          const target = routeForAuthSession(roleRes.activeRole, roleRes.nextStep);
          if (roleRes.activeRole === 'vendor') {
            await resolveAndRouteVendor(target);
          } else {
            setScreenRaw(target);
          }
        } else {
          setRoleError(null);
          setScreenRaw('joinAs');
        }
      } catch (err) {
        setOtpError(getAuthErrorMessage(err, 'otp'));
      } finally {
        setOtpLoading(false);
      }
    },
    [auth, otpLoading, phoneNumber],
  );

  const handleResendOtp = useCallback(async (): Promise<number | void> => {
    if (resendingOtp) return;
    setResendingOtp(true);
    setOtpError(null);
    try {
      const res = await auth.sendOtp(phoneNumber);
      return res.resendInSeconds ?? res.expiresIn ?? auth.resendInSeconds;
    } catch (err) {
      setOtpError(getAuthErrorMessage(err, 'otp'));
      if (isApiError(err) && err.status === 429) {
        return err.retryAfter ?? 60;
      }
      return 0;
    } finally {
      setResendingOtp(false);
    }
  }, [auth, phoneNumber, resendingOtp]);

  const handleSelectRole = useCallback(
    async (role: UserRole) => {
      if (roleLoading) return;
      setRoleLoading(true);
      setRoleError(null);
      try {
        const res = await auth.selectRole(role);
        const target = routeForAuthSession(res.activeRole, res.nextStep);
        if (res.activeRole === 'vendor') {
          await resolveAndRouteVendor(target);
        } else {
          setScreenRaw(target);
        }
      } catch (err) {
        setRoleError(getAuthErrorMessage(err, 'role'));
      } finally {
        setRoleLoading(false);
      }
    },
    [auth, roleLoading],
  );

  const handleSwitchRole = useCallback(
    async (targetRole: UserRole) => {
      if (switchingRole || !auth.roles.includes(targetRole)) return;
      setSwitchingRole(true);
      try {
        const res = await auth.switchRole(targetRole);
        const nextRole = res.activeRole ?? targetRole;
        const target = routeForAuthSession(nextRole, res.nextStep);
        if (nextRole === 'vendor') {
          await resolveAndRouteVendor(target);
        } else {
          setScreenRaw(target);
        }
      } catch (err) {
        Alert.alert('Switch Role', getAuthErrorMessage(err, 'switch'));
      } finally {
        setSwitchingRole(false);
      }
    },
    [auth, switchingRole],
  );

  const handleLogout = useCallback(async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await auth.logout();
    } finally {
      clearCustomerCache();
      clearVendorCache();
      setVendorBankAccounts([]);
      setLoggingOut(false);
      setPhoneNumber('');
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setCustomerAvatarUrl(undefined);
      setSelectedOpportunity(null);
      setSelectedVendor(null);
      setScreenRaw('login');
    }
  }, [auth, loggingOut]);

  useEffect(() => {
    if (screen === 'onboarding' || auth.status === 'loading') {
      return;
    }

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (
          auth.status === 'signedIn' &&
          (screen === 'dashboard' || screen === 'vendorDashboard')
        ) {
          return false;
        }
        if (screen === 'login') {
          setPhoneNumber('');
          setLoginError(null);
          setCustomerName('');
          setCustomerEmail('');
          setCustomerPhone('');
          setCustomerAvatarUrl(undefined);
          setScreen('splash');
          return true;
        }
        if (screen === 'paymentSuccess') {
          setScreen('payFees');
          return true;
        }
        if (screen === 'underReview') {
          setScreen('projectRequirements');
          return true;
        }
        if (screen === 'projectDetails') {
          setScreen(projectDetailsPreviousScreen);
          return true;
        }
        if (screen === 'cancelProject') {
          setScreen(cancelProjectPreviousScreen);
          return true;
        }
        if (screen === 'vendorMyRevenue') {
          setScreen(vendorRevenuePreviousScreen);
          return true;
        }
        setScreen(PREVIOUS_SCREEN[screen]);
        return true;
      },
    );

    return () => subscription.remove();
  }, [
    screen,
    capacityOption,
    auth.status,
    projectDetailsPreviousScreen,
    cancelProjectPreviousScreen,
    vendorRevenuePreviousScreen,
    setScreen,
  ]);

  if (auth.status === 'loading') {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#EEF6E2',
        }}
      >
        <ActivityIndicator size="large" color="#007E3E" />
      </View>
    );
  }

  return (
    <>
      {screen === 'onboarding' ? (
        <OnboardingScreen
          onContinue={(lang) => {
            setLanguage(lang);
            setScreen('splash');
          }}
        />
      ) : screen === 'splash' ? (
        <SplashScreen
          onGetStarted={() => {
            setPhoneNumber('');
            setLoginError(null);
            setScreen('login');
          }}
        />
      ) : screen === 'login' ? (
        <LoginScreen
          mobileNumber={phoneNumber}
          onMobileNumberChange={setPhoneNumber}
          loading={loginLoading}
          error={loginError}
          onClearError={() => setLoginError(null)}
          onContinue={handleSendOtp}
        />
      ) : screen === 'verification' ? (
        <VerificationScreen
          phoneNumber={phoneNumber}
          otpLength={settings.otp_length || auth.otpLength}
          resendInSeconds={settings.otp_resend_seconds || auth.resendInSeconds}
          loading={otpLoading}
          resending={resendingOtp}
          error={otpError}
          onClearError={() => setOtpError(null)}
          onEditPhone={() => {
            setOtpError(null);
            setScreen('login');
          }}
          onResend={handleResendOtp}
          onContinue={handleVerifyOtp}
        />
      ) : screen === 'joinAs' ? (
        <JoinAsScreen
          loading={roleLoading}
          error={roleError}
          onContinue={handleSelectRole}
          onBack={() => {
            setRoleError(null);
            setScreen('verification');
          }}
          onEditPhone={() => {
            setRoleError(null);
            setScreen('verification');
          }}
        />
      ) : screen === 'role' ? (
        <RoleScreen
          onContinue={() => setScreen('companyBusinessDetails')}
          onBack={() => setScreen('joinAs')}
        />
      ) : screen === 'companyBusinessDetails' ? (
        <CompanyBusinessDetailsScreen
          onContinue={() => setScreen('selectSystems')}
          onBack={() => setScreen('role')}
        />
      ) : screen === 'selectSystems' ? (
        <SelectSystemsScreen
          onContinue={() => setScreen('business')}
          onBack={() => setScreen('companyBusinessDetails')}
        />
      ) : screen === 'business' ? (
        <BusinessScreen
          onContinue={() => setScreen('bankAccount')}
          onBack={() => setScreen('selectSystems')}
        />
      ) : screen === 'bankAccount' ? (
        <BankAccountScreen
          onContinue={() => setScreen('companyProfile')}
          onBack={() => setScreen('business')}
        />
      ) : screen === 'companyProfile' ? (
        <CompanyProfileScreen
          onContinue={() => setScreen('submitted')}
          onBack={() => setScreen('bankAccount')}
        />
      ) : screen === 'submitted' ? (
        <SubmittedScreen
          onExploreDashboard={() => setScreen('vendorDashboard')}
          onContinue={() => setScreen('vendorDashboard')}
          onContactSupport={() => setScreen('vendorChats')}
        />
      ) : screen === 'vendorDashboard' ? (
        <VendorDashboardScreen
          onOpenNotifications={() => setScreen('b2bNotifications')}
          onCompleteKyc={() => setScreen('vendorKycDocuments')}
          onOpenRevenue={() => {
            setVendorRevenuePreviousScreen('vendorDashboard');
            setScreen('vendorMyRevenue');
          }}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateMarketplace={() => setScreen('b2bMyMarketplace')}
          onNavigateJobs={() => {
            setOpportunityFilter('All');
            setOpportunityTab(selectedOpportunity?.category === 'amc' ? 'amc' : 'new_jobs');
            setScreen('myOpportunities');
          }}
          onNavigateDocuments={() => setScreen('b2bMyProjects')}
          onNavigateChats={() => setScreen('vendorChats')}
          onNavigateProfile={() => setScreen('vendorAccount')}
          onViewAllOpportunities={(filter) => {
            setOpportunityFilter(filter || 'All');
            setOpportunityTab('new_jobs');
            setScreen('myOpportunities');
          }}
          onViewAllAMC={() => {
            setOpportunityFilter('All');
            setOpportunityTab('amc');
            setScreen('myOpportunities');
          }}
          onViewAllMarketplace={() => setScreen('exploreMarketplace')}
          onPostRequirement={() => setScreen('b2bPostRequirement')}
          onCreateAvailableWanted={() => setScreen('b2bCreateAvailableWanted')}
          onViewAllDLP={() => {
            setOpportunityFilter('All');
            setOpportunityTab(selectedOpportunity?.category === 'amc' ? 'amc' : 'new_jobs');
            setScreen('myOpportunities');
          }}
          onViewDetails={(item) => {
            setSelectedOpportunity(item);
            setScreen('reviewOpportunity');
          }}
          onSubmitBid={(item) => {
            setSelectedOpportunity(item);
            setScreen('submitBid');
          }}
        />
      ) : screen === 'vendorAccount' ? (
        <VendorAccountScreen
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateJobs={() => {
            setOpportunityFilter('All');
            setOpportunityTab(
              selectedOpportunity?.category === 'amc' ? 'amc' : 'new_jobs',
            );
            setScreen('myOpportunities');
          }}
          onNavigateDocuments={() => setScreen('b2bMyProjects')}
          onNavigateChats={() => setScreen('vendorChats')}
          onSwitchToCustomer={() => handleSwitchRole('customer')}
          canSwitchToCustomer={auth.roles.includes('customer')}
          switchingRole={switchingRole}
          onLogout={handleLogout}
          loggingOut={loggingOut}
          onSelectOption={(optionKey) => {
            if (optionKey === 'edit_profile') {
              setScreen('vendorEditProfile');
            } else if (optionKey === 'company_information') {
              setScreen('vendorCompanyInformation');
            } else if (optionKey === 'kyc_documents') {
              setScreen('vendorKycDocuments');
            } else if (optionKey === 'language') {
              setScreen('vendorLanguage');
            } else if (optionKey === 'my_reviews') {
              setScreen('vendorMyReviews');
            } else if (optionKey === 'manage_bank_accounts') {
              setScreen('vendorManageAccounts');
            } else if (optionKey === 'saved_bids') {
              setScreen('vendorSavedBids');
            } else if (optionKey === 'my_revenue') {
              setVendorRevenuePreviousScreen('vendorAccount');
              setScreen('vendorMyRevenue');
            } else if (optionKey === 'defect_liability_period') {
              setScreen('vendorDlpRequests');
            } else if (optionKey === 'disputes') {
              setScreen('vendorDisputes');
            }
          }}
        />
      ) : screen === 'vendorCompanyInformation' ? (
        <VendorCompanyInformationScreen
          onBack={() => setScreen('vendorAccount')}
          onSave={() => setScreen('vendorAccount')}
        />
      ) : screen === 'vendorKycDocuments' ? (
        <VendorKycDocumentsScreen
          onBack={() => setScreen('vendorAccount')}
          onSave={() => setScreen('vendorAccount')}
        />
      ) : screen === 'vendorEditProfile' ? (
        <VendorEditProfileScreen
          onBack={() => setScreen('vendorAccount')}
          onSave={() => setScreen('vendorAccount')}
        />
      ) : screen === 'vendorLanguage' ? (
        <VendorLanguageScreen
          onBack={() => setScreen('vendorAccount')}
          onContinue={() => setScreen('vendorAccount')}
        />
      ) : screen === 'vendorMyReviews' ? (
        <VendorMyReviewsScreen onBack={() => setScreen('vendorAccount')} />
      ) : screen === 'vendorSavedBids' ? (
        <VendorSavedBidsScreen
          onBack={() => setScreen('vendorAccount')}
          onViewDetails={(bid) => {
            setSelectedOpportunity(bid);
            setScreen('reviewOpportunity');
          }}
          onSubmitBid={(bid) => {
            setSelectedOpportunity(bid);
            setScreen('submitBid');
          }}
        />
      ) : screen === 'vendorMyRevenue' ? (
        <VendorMyRevenueScreen
          onBack={() => setScreen(vendorRevenuePreviousScreen)}
        />
      ) : screen === 'exploreMarketplace' ? (
        <ExploreMarketplaceScreen
          onBack={() => setScreen('vendorDashboard')}
        />
      ) : screen === 'b2bPostRequirement' ? (
        <PostRequirementStep1Screen
          onBack={() => setScreen('vendorDashboard')}
          onContinue={() => setScreen('b2bPostRequirementStep2')}
        />
      ) : screen === 'b2bPostRequirementStep2' ? (
        <PostRequirementStep2Screen
          onBack={() => setScreen('b2bPostRequirement')}
          onContinue={() => setScreen('b2bPostRequirementStep3')}
        />
      ) : screen === 'b2bPostRequirementStep3' ? (
        <PostRequirementStep3Screen
          onBack={() => setScreen('b2bPostRequirementStep2')}
          onContinue={() => setScreen('b2bPostRequirementReview')}
        />
      ) : screen === 'b2bPostRequirementReview' ? (
        <PostRequirementReviewScreen
          onBack={() => setScreen('b2bPostRequirementStep3')}
          onEditLocation={() => setScreen('b2bPostRequirementStep2')}
          onEditRequirement={() => setScreen('b2bPostRequirement')}
          onEditDocuments={() => setScreen('b2bPostRequirementStep3')}
          onPostProject={() => setScreen('b2bPostUnderReview')}
        />
      ) : screen === 'b2bPostUnderReview' ? (
        <PostUnderReviewScreen
          onGoHome={() => setScreen('vendorDashboard')}
        />
      ) : screen === 'b2bCreateAvailableWanted' ? (
        <CreateAvailableWantedPostScreen
          onBack={() => setScreen('vendorDashboard')}
          onContinue={() => setScreen('b2bPostRequirementReviewAvailable')}
        />
      ) : screen === 'b2bPostRequirementReviewAvailable' ? (
        <PostRequirementReviewScreen
          variant="available"
          onBack={() => setScreen('b2bCreateAvailableWanted')}
          onEditLocation={() => setScreen('b2bCreateAvailableWanted')}
          onEditDocuments={() => setScreen('b2bCreateAvailableWanted')}
          onPostProject={() => setScreen('b2bPostUnderReview')}
        />
      ) : screen === 'b2bMyMarketplace' ? (
        <MyMarketplaceScreen
          onViewDetails={(item) => {
            if (item.type === 'pending_bid') {
              setScreen('b2bPendingReview');
            } else {
              setScreen('b2bReviewOpportunity');
            }
          }}
          onSubmitBid={() => setScreen('b2bReviewOpportunity')}
          onPressRequest={() => setScreen('b2bBidsReceived')}
          onCompletedCardPress={() => setScreen('b2bProjectCompleted')}
          onCancelledCardPress={() => setScreen('b2bProjectCancelled')}
          onPostRequirement={() => setScreen('b2bPostRequirement')}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateDocuments={() => setScreen('b2bMyProjects')}
          onNavigateChats={() => setScreen('vendorChats')}
          onNavigateProfile={() => setScreen('vendorAccount')}
        />
      ) : screen === 'b2bReviewOpportunity' ? (
        <B2BReviewOpportunityScreen
          onBack={() => setScreen('b2bMyMarketplace')}
          onSubmitBid={() => setScreen('b2bSubmitBid')}
        />
      ) : screen === 'b2bSubmitBid' ? (
        <B2BSubmitBidScreen
          onBack={() => setScreen('b2bReviewOpportunity')}
          onSubmitSuccess={() => setScreen('b2bBidSubmittedSuccess')}
        />
      ) : screen === 'b2bBidSubmittedSuccess' ? (
        <B2BBidSubmittedSuccessScreen
          onExploreMore={() => setScreen('b2bMyMarketplace')}
        />
      ) : screen === 'b2bPendingReview' ? (
        <B2BPendingReviewScreen
          onBack={() => setScreen('b2bMyMarketplace')}
          onEditBid={() => setScreen('b2bSubmitBid')}
        />
      ) : screen === 'b2bBidsReceived' ? (
        <B2BBidsReceivedScreen
          onBack={() => setScreen('b2bMyMarketplace')}
          onViewDetails={() => setScreen('b2bReviewBidDetails')}
          onFinalizeVendor={() => setScreen('b2bFinalizeVendor')}
          onChat={() => setScreen('vendorChats')}
        />
      ) : screen === 'b2bReviewBidDetails' ? (
        <B2BReviewBidDetailsScreen
          onBack={() => setScreen('b2bBidsReceived')}
          onAskQuestion={() => setScreen('vendorChats')}
          onFinalizeVendor={() => setScreen('b2bFinalizeVendor')}
        />
      ) : screen === 'b2bFinalizeVendor' ? (
        <B2BFinalizeVendorScreen
          onBack={() => setScreen('b2bBidsReceived')}
          onProceedOnPlatform={() => setScreen('b2bMyMarketplace')}
          onGetVendorContact={() => setScreen('b2bVendorContactRequested')}
        />
      ) : screen === 'b2bVendorContactRequested' ? (
        <B2BVendorContactRequestedScreen
          onPostMoreRequirements={() => setScreen('b2bConfirmAndProceed')}
        />
      ) : screen === 'b2bConfirmAndProceed' ? (
        <B2BConfirmAndProceedScreen
          onBack={() => setScreen('b2bVendorContactRequested')}
          onPayNow={() => setScreen('b2bPaymentSuccess')}
        />
      ) : screen === 'b2bPaymentSuccess' ? (
        <B2BPaymentSuccessScreen
          onGoBackToVendor={() => setScreen('b2bMyMarketplace')}
        />
      ) : screen === 'b2bProjectCompleted' ? (
        <B2BProjectCompletedScreen
          onBack={() => setScreen('b2bMyMarketplace')}
          onChatPress={() => setScreen('vendorChats')}
        />
      ) : screen === 'b2bProjectCancelled' ? (
        <B2BProjectCancelledScreen
          onBack={() => setScreen('b2bMyMarketplace')}
        />
      ) : screen === 'b2bMyProjects' ? (
        <B2BMyProjectsScreen
          onOpportunityCardPress={() => setScreen('b2bOpportunityCompleted')}
          onRequestedCardPress={() => setScreen('b2bProjectCompleted')}
          onPostRequirement={() => setScreen('b2bPostRequirement')}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateJobs={() => setScreen('b2bMyMarketplace')}
          onNavigateChats={() => setScreen('b2bMessages')}
          onNavigateProfile={() => setScreen('vendorAccount')}
        />
      ) : screen === 'b2bOpportunityCompleted' ? (
        <B2BOpportunityCompletedScreen
          onBack={() => setScreen('b2bMyProjects')}
          onCheckRevenue={() => {
            setVendorRevenuePreviousScreen('vendorUpdateStatus');
            setScreen('vendorMyRevenue');
          }}
          onRaiseDispute={() => setScreen('b2bRaiseDispute')}
        />
      ) : screen === 'b2bRaiseDispute' ? (
        <B2BRaiseDisputeScreen
          onBack={() => setScreen('b2bOpportunityCompleted')}
          onSubmitSuccess={() => setScreen('b2bDisputeSubmitted')}
        />
      ) : screen === 'b2bDisputeSubmitted' ? (
        <B2BDisputeSubmittedScreen
          onBackToProject={() => setScreen('b2bOpportunityCompleted')}
        />
      ) : screen === 'b2bMessages' ? (
        <B2BMessagesScreen
          onChatPress={() => setScreen('b2bChatDetail')}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateJobs={() => setScreen('b2bMyMarketplace')}
          onNavigateDocuments={() => setScreen('b2bMyProjects')}
          onNavigateProfile={() => setScreen('vendorAccount')}
        />
      ) : screen === 'b2bChatDetail' ? (
        <B2BChatDetailScreen
          onBack={() => setScreen('b2bMessages')}
        />
      ) : screen === 'b2bNotifications' ? (
        <B2BNotificationsScreen
          onBack={() => setScreen('vendorDashboard')}
        />
      ) : screen === 'vendorDlpRequests' ? (
        <VendorDlpRequestsScreen
          onBack={() => setScreen('vendorAccount')}
          onGoHome={() => setScreen('vendorDashboard')}
          onViewProjectDetails={() => {
            setVendorProjectDetailsPreviousScreen('vendorDlpRequests');
            setScreen('vendorProjectDetails');
          }}
          onNeedHelp={() => setScreen('vendorChats')}
        />
      ) : screen === 'vendorDisputes' ? (
        <DisputesScreen onBack={() => setScreen('vendorAccount')} />
      ) : screen === 'vendorManageAccounts' ? (
        <VendorManageAccountsScreen
          accounts={vendorBankAccounts}
          onBack={() => setScreen('vendorAccount')}
          onChangeAccounts={setVendorBankAccounts}
          onEditAccount={(accountId) => {
            setEditingBankAccountId(accountId);
            setBankAccountEditorMode('edit');
            setScreen('vendorBankAccountDetails');
          }}
          onAddAccount={() => {
            setEditingBankAccountId(null);
            setBankAccountEditorMode('add');
            setScreen('vendorBankAccountDetails');
          }}
        />
      ) : screen === 'vendorBankAccountDetails' ? (
        <VendorBankAccountDetailsScreen
          mode={bankAccountEditorMode}
          accountId={editingBankAccountId ?? undefined}
          initialValue={
            bankAccountEditorMode === 'edit'
              ? vendorBankAccounts.find(
                (account) => account.id === editingBankAccountId,
              )
              : undefined
          }
          onBack={() => setScreen('vendorManageAccounts')}
          onSave={(details) => {
            const resolvedId = details.id || editingBankAccountId || `account-${Date.now()}`;
            if (bankAccountEditorMode === 'edit' && editingBankAccountId) {
              setVendorBankAccounts((prev) =>
                prev.map((account) =>
                  account.id === editingBankAccountId
                    ? { ...account, ...details, id: resolvedId }
                    : account,
                ),
              );
            } else {
              setVendorBankAccounts((prev) => [
                ...prev,
                { ...details, id: resolvedId },
              ]);
            }
            setScreen('vendorManageAccounts');
          }}
        />
      ) : screen === 'vendorChats' ? (
        <VendorChatScreen
          initialProjectCode={initialChatProjectCode}
          onClearInitialTarget={() => setInitialChatProjectCode(undefined)}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateJobs={() => {
            setOpportunityFilter('All');
            setOpportunityTab(selectedOpportunity?.category === 'amc' ? 'amc' : 'new_jobs');
            setScreen('myOpportunities');
          }}
          onNavigateDocuments={() => setScreen('b2bMyProjects')}
          onNavigateProfile={() => setScreen('vendorAccount')}
        />
      ) : screen === 'myOpportunities' ? (
        <NewJobsScreen
          initialFilter={opportunityFilter}
          initialTab={opportunityTab}
          onCompleteKyc={() => setScreen('vendorKycDocuments')}
          onTabChange={(tab) => setOpportunityTab(tab)}
          onFilterChange={(filter) => setOpportunityFilter(filter)}
          onBack={() => setScreen('vendorDashboard')}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateJobs={() => setScreen('myOpportunities')}
          onNavigateDocuments={() => setScreen('b2bMyProjects')}
          onNavigateChats={() => setScreen('vendorChats')}
          onNavigateProfile={() => setScreen('vendorAccount')}
          onViewDetails={(item) => {
            setSelectedOpportunity(item);
            setScreen('reviewOpportunity');
          }}
          onSubmitBid={(item) => {
            setSelectedOpportunity(item);
            setScreen('submitBid');
          }}
          onViewProject={(item) => {
            const projCode = item.projectCode || item.id;
            if (item.category === 'amc') {
              setSelectedVendorProject({
                id: projCode,
                code: projCode,
                title: item.title,
                subtitle: item.subtitle,
                category: 'amc',
                status: 'ongoing',
                progress: 0,
                progressLabel: '0% Completed',
              });
              setVendorProjectDetailsPreviousScreen('myOpportunities');
              setScreen('vendorAmcProjectDetails');
              return;
            }
            setSelectedVendorProject({
              id: projCode,
              code: projCode,
              title: item.title,
              subtitle: item.subtitle,
              category: 'new_jobs',
              status: 'ongoing',
              progress: 0,
              progressLabel: '0% Completed',
            });
            setVendorProjectDetailsPreviousScreen('myOpportunities');
            setScreen('vendorProjectDetails');
          }}
        />
      ) : screen === 'reviewOpportunity' ? (
        <ReviewOpportunityScreen
          opportunity={selectedOpportunity}
          onBack={() => setScreen('myOpportunities')}
          onAskQuestion={() => setScreen('vendorChats')}
          onSubmitBid={(nextOpp) => {
            if (nextOpp) setSelectedOpportunity(nextOpp);
            setScreen('submitBid');
          }}
          onReportProject={() => setScreen('reportProject')}
          onEditBid={(nextOpp) => {
            if (nextOpp) setSelectedOpportunity(nextOpp);
            setScreen('submitBid');
          }}
          onDeleteBid={() => setScreen('myOpportunities')}
          onViewProject={(projectCode, nextOpp) => {
            const src = nextOpp || selectedOpportunity;
            const isAmcProj = src?.category === 'amc';
            setSelectedVendorProject({
              id: projectCode,
              code: projectCode,
              title: src?.title || `Project ${projectCode}`,
              subtitle: src?.subtitle || projectCode,
              category: isAmcProj ? 'amc' : 'new_jobs',
              status: 'ongoing',
              progress: 0,
              progressLabel: '0% Completed',
            });
            setVendorProjectDetailsPreviousScreen('reviewOpportunity');
            setScreen(isAmcProj ? 'vendorAmcProjectDetails' : 'vendorProjectDetails');
          }}
          onNeedHelp={() => setScreen('vendorChats')}
        />
      ) : screen === 'reportProject' ? (
        <ReportProjectScreen
          opportunity={selectedOpportunity}
          onBack={() => setScreen('reviewOpportunity')}
          onSubmitReport={() => setScreen('reviewOpportunity')}
        />
      ) : screen === 'submitBid' ? (
        <SubmitBidScreen
          opportunity={selectedOpportunity}
          onBack={() => setScreen('reviewOpportunity')}
          onSubmitSuccess={() => setScreen('bidSubmittedSuccess')}
          onReportProject={() => setScreen('reportProject')}
        />
      ) : screen === 'bidSubmittedSuccess' ? (
        <BidSubmittedSuccessScreen
          onExploreMore={() => {
            setOpportunityFilter('All');
            setOpportunityTab(selectedOpportunity?.category === 'amc' ? 'amc' : 'new_jobs');
            setScreen('myOpportunities');
          }}
        />
      ) : screen === 'vendorMyProjects' ? (
        <VendorMyProjectsScreen
          initialCategory={vendorMyProjectsCategory}
          onCategoryChange={(cat) => setVendorMyProjectsCategory(cat)}
          onNavigateHome={() => setScreen('vendorDashboard')}
          onNavigateJobs={() => {
            setOpportunityFilter('All');
            setOpportunityTab('new_jobs');
            setScreen('myOpportunities');
          }}
          onNavigateProjects={() => setScreen('vendorMyProjects')}
          onNavigateChats={() => setScreen('vendorChats')}
          onNavigateProfile={() => setScreen('vendorAccount')}
          onSelectProject={(proj) => {
            if (proj.category === 'amc' || vendorMyProjectsCategory === 'amc' || proj.id.includes('amc')) {
              setSelectedVendorProject({
                ...proj,
                category: 'amc',
              });
              setVendorProjectDetailsPreviousScreen('vendorMyProjects');
              setScreen('vendorAmcProjectDetails');
              return;
            }
            const isCompleted = proj.status === 'completed';
            setSelectedVendorProject({
              ...proj,
              code: proj.code,
              progress: isCompleted ? 100 : (proj.progress || 0),
              progressLabel: isCompleted ? '100% Completed' : (proj.progressLabel || '0% Completed'),
            });
            setSelectedVendorMilestone(null);
            setProjectMilestones(INITIAL_PROJECT_MILESTONES);
            setVendorProjectDetailsPreviousScreen('vendorMyProjects');
            setScreen('vendorProjectDetails');
          }}
        />
      ) : screen === 'vendorProjectDetails' ? (
        <VendorProjectDetailsScreen
          project={selectedVendorProject}
          projectCode={selectedVendorProject?.code || selectedVendorProject?.id}
          milestones={projectMilestones}
          onBack={() => setScreen(vendorProjectDetailsPreviousScreen)}
          onChat={() => {
            setInitialChatProjectCode(
              selectedVendorProject?.code || selectedVendorProject?.id,
            );
            setScreen('vendorChats');
          }}
          onUpdateMilestoneStatus={(milestone) => {
            setSelectedVendorMilestone(milestone ?? null);
            setUpdateStatusInitialStep('upload');
            setScreen('vendorUpdateStatus');
          }}
          onViewMilestoneDetail={(milestone) => {
            setSelectedVendorMilestone(milestone);
            setUpdateStatusInitialStep('paymentMode');
            setScreen('vendorUpdateStatus');
          }}
          onViewProjectDetails={() => {
            setSelectedDetailsProjectCode(
              selectedVendorProject?.code || selectedVendorProject?.id,
            );
            setSelectedDetailsIsVendor(true);
            setProjectDetailsPreviousScreen('vendorProjectDetails');
            setScreen('projectDetails');
          }}
          onRaiseDispute={() => setScreen('reportProject')}
          onNeedHelp={() => setScreen('vendorChats')}
        />
      ) : screen === 'vendorUpdateStatus' ? (
        <UpdateStatusScreen
          project={selectedVendorProject}
          projectCode={selectedVendorProject?.code || selectedVendorProject?.id}
          milestone={selectedVendorMilestone}
          initialStep={updateStatusInitialStep}
          onBack={() => setScreen('vendorProjectDetails')}
          onNeedHelp={() => setScreen('vendorChats')}
          onCheckRevenue={() => {
            setVendorRevenuePreviousScreen('vendorUpdateStatus');
            setScreen('vendorMyRevenue');
          }}
          onContinue={() => {
            setScreen('vendorSubmitApproval');
          }}
          onMarkAsCompleted={() => {
            setScreen('milestoneCompleted');
          }}
        />
      ) : screen === 'milestoneCompleted' ? (
        <MilestoneCompletedScreen
          onGoBack={() => setScreen('vendorProjectDetails')}
        />
      ) : screen === 'vendorSubmitApproval' ? (
        <SubmitForApprovalScreen
          projectCode={selectedVendorProject?.code || selectedVendorProject?.id}
          onBack={() => setScreen('vendorUpdateStatus')}
          onNo={() => setScreen('vendorProjectDetails')}
          onYesContinue={() => setScreen('vendorCompletionOtp')}
        />
      ) : screen === 'vendorCompletionOtp' ? (
        <CompletionOtpScreen
          code={selectedVendorProject?.code || selectedVendorProject?.id || ''}
          onBack={() => setScreen('vendorSubmitApproval')}
          onVerifySuccess={() => {
            setProjectMilestones((prev) =>
              prev.map((m) => ({
                ...m,
                completed: true,
                date: '12 Aug',
                linkText: 'Receipt available',
                linkAction: 'receiptAvailable',
                subtitle: '12 Aug • Receipt available',
                remainingBalance: undefined,
              }))
            );
            if (selectedVendorProject) {
              setSelectedVendorProject({
                ...selectedVendorProject,
                progress: 100,
                progressLabel: '100% Completed',
              });
            }
            setScreen('vendorProjectCompleted');
          }}
        />
      ) : screen === 'vendorProjectCompleted' ? (
        <MilestoneCompletedScreen
          title="Project Completed!"
          subtitle="The customer has approved the project and the completion OTP has been verified successfully."
          onGoBack={() => setScreen('vendorProjectDetails')}
        />
      ) : screen === 'vendorAmcProjectDetails' ? (
        <VendorAMCProjectDetailsScreen
          onScheduleVisit={() => setScreen('vendorAmcScheduleVisit')}
          onBack={() => setScreen('vendorMyProjects')}
          onCompleteVisit={() => setScreen('vendorAmcUpdateVisitStatus')}
        />
      ) : screen === 'vendorAmcScheduleVisit' ? (
        <VendorAMCScheduleVisitScreen
          contractId={selectedVendorProject?.id}
          onBack={() => setScreen('vendorAmcProjectDetails')}
          onSchedule={() => setScreen('vendorAmcVisitScheduledSuccess')}
        />
      ) : screen === 'vendorAmcVisitScheduledSuccess' ? (
        <VendorAMCVisitScheduledSuccessScreen
          onBack={() => {
            setAmcVisits(SCHEDULED_AMC_VISITS);
            setScreen('vendorAmcProjectDetails');
          }}
        />
      ) : screen === 'vendorAmcUpdateVisitStatus' ? (
        <VendorAMCUpdateVisitStatusScreen
          onBack={() => setScreen('vendorAmcProjectDetails')}
          onUpdateStatus={() => {
            setAmcVisits((prev) =>
              prev.map((v) => {
                if (v.id === 'v-2') {
                  return {
                    ...v,
                    completed: true,
                    subtitle: '26 Sep',
                    statusBadge: 'You Scheduled',
                  };
                }
                if (v.id === 'v-3') {
                  return {
                    ...v,
                    subtitle: '26 Sep',
                    statusBadge: 'You Scheduled',
                  };
                }
                return v;
              })
            );
            setScreen('vendorAmcVisitCompleted');
          }}
        />
      ) : screen === 'vendorAmcVisitCompleted' ? (
        <MilestoneCompletedScreen
          title="2ND VISIT COMPLETED"
          onGoBack={() => setScreen('vendorAmcProjectDetails')}
        />
      ) : screen === 'dashboard' ? (
        <DashboardScreen
          userName={customerName}
          userAvatarUrl={customerAvatarUrl}
          onOpenNotifications={() => setScreen('notifications')}
          onPostRequirement={openPostRequirementWizard}
          onNavigateProjects={() => setScreen('myProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
        />
      ) : screen === 'myProjects' ? (
        <RequestScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={openPostRequirementWizard}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onOpenReview={() => setScreen('requestReview')}
          onOpenUnderReview={() => setScreen('recommendation')}
          onRepostRequirement={(detail) => openPrefilledWizard(detail, 'edit')}
          onCardPress={(req) => {
            setSelectedDetailsProjectCode(undefined);
            setSelectedDetailsIsVendor(false);
            setSelectedRequirementId(req.id);
            setSelectedRequirementTitle(req.title);
            setProjectDetailsPreviousScreen('myProjects');
            setScreen('projectDetails');
          }}
        />
      ) : screen === 'pendingProjects' ? (
        <PendingScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={openPostRequirementWizard}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onCardPress={(req) => {
            setSelectedDetailsProjectCode(undefined);
            setSelectedDetailsIsVendor(false);
            setSelectedRequirementId(req.id);
            setSelectedRequirementTitle(req.title);
            setProjectDetailsPreviousScreen('pendingProjects');
            setScreen('projectDetails');
          }}
        />
      ) : screen === 'awaitingBids' ? (
        <AwaitingBidsScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={openPostRequirementWizard}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onCardPress={(req) => {
            setSelectedRequirementId(req.id);
            setSelectedRequirementTitle(req.title);
            setScreen('bidsReceived');
          }}
        />
      ) : screen === 'ongoingProjects' ? (
        <OngoingScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={openPostRequirementWizard}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onCardPress={(proj) => {
            setSelectedOngoingProject({
              code: proj.code,
              title: proj.title.replace(/\n/g, ' '),
              progressPercent: proj.progressPercent,
            });
            setScreen('customerOngoingDetails');
          }}
        />
      ) : screen === 'customerOngoingDetails' ? (
        <ProjectCompletedScreen
          onBack={() => setScreen('ongoingProjects')}
          projectTitle={selectedOngoingProject?.title || 'Solar Project'}
          projectCode={selectedOngoingProject?.code}
          progressPercent={selectedOngoingProject?.progressPercent ?? 0}
          onChat={() => {
            setInitialChatProjectCode(selectedOngoingProject?.code);
            setScreen('chats');
          }}
          onViewVendorProfile={(vendorId) => {
            setSelectedVendor(null);
            setSelectedVendorProfileId(vendorId);
            setScreen('vendorProfile');
          }}
          onCancelProject={() => {
            setSelectedCancelProjectCode(selectedOngoingProject?.code);
            setCancelProjectPreviousScreen('customerOngoingDetails');
            setScreen('cancelProject');
          }}
          onNeedHelp={() => setScreen('chats')}
        />
      ) : screen === 'completedProjects' ? (
        <CompletedScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={openPostRequirementWizard}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
        />
      ) : screen === 'cancelledProjects' ? (
        <CancelledScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={openPostRequirementWizard}
          onRepostRequirement={(detail) => openPrefilledWizard(detail, 'edit')}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
        />
      ) : screen === 'chats' ? (
        <ChatScreen
          initialProjectCode={initialChatProjectCode}
          onClearInitialTarget={() => setInitialChatProjectCode(undefined)}
          onNavigateHome={() => setScreen('dashboard')}
          onNavigateProjects={() => setScreen('myProjects')}
          onPostRequirement={() => setScreen('postRequirement')}
          onOpenProfile={() => setScreen('customerProfile')}
        />
      ) : screen === 'customerProfile' ? (
        <CustomerProfileScreen
          userName={customerName}
          userEmail={customerEmail}
          userPhone={customerPhone}
          userAvatarUrl={customerAvatarUrl}
          onNavigateHome={() => setScreen('dashboard')}
          onNavigateProjects={() => setScreen('myProjects')}
          onPostRequirement={() => setScreen('postRequirement')}
          onOpenChats={() => setScreen('chats')}
          onSwitchToVendor={() => handleSwitchRole('vendor')}
          canSwitchToVendor={auth.roles.includes('vendor')}
          switchingRole={switchingRole}
          onUpdateProfile={(data) => {
            setCustomerName(data.name);
            setCustomerEmail(data.email);
            setCustomerPhone(data.phone);
            if (data.avatarUrl) {
              setCustomerAvatarUrl(data.avatarUrl);
            }
          }}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      ) : screen === 'bidsReceived' ? (
        <BidsReceivedScreen
          requirementId={selectedRequirementId}
          projectSubtitle={selectedRequirementTitle}
          onBack={() => setScreen('awaitingBids')}
          onUnlockBids={() => setScreen('unlockBids')}
          onAskQuestion={() => setScreen('chats')}
          onNeedHelp={() => setScreen('chats')}
          onFinalize={(bid) => {
            setSelectedVendor((bid as BidItem) ?? null);
            setScreen('confirmProceed');
          }}
          onSelectVendor={(bid) => {
            setSelectedVendorProfileId(undefined);
            setSelectedVendor((bid as BidItem) ?? null);
            setScreen('vendorProfile');
          }}
          onViewProjectDetails={() => {
            setSelectedDetailsProjectCode(undefined);
            setSelectedDetailsIsVendor(false);
            setProjectDetailsPreviousScreen('bidsReceived');
            setScreen('projectDetails');
          }}
          onCancelProject={() => {
            setSelectedCancelProjectCode(undefined);
            setCancelProjectPreviousScreen('bidsReceived');
            setScreen('cancelProject');
          }}
        />
      ) : screen === 'unlockBids' ? (
        <UnlockBidsScreen
          requirementId={selectedRequirementId}
          projectSubtitle={selectedRequirementTitle}
          onBack={() => setScreen('bidsReceived')}
          onAskQuestion={() => setScreen('chats')}
          onNeedHelp={() => setScreen('chats')}
          onFinalize={(bid) => {
            setSelectedVendor(bid);
            setScreen('confirmProceed');
          }}
          onSelectVendor={(bid) => {
            setSelectedVendor(bid);
            setScreen('vendorProfile');
          }}
          onViewProjectDetails={() => {
            setSelectedDetailsProjectCode(undefined);
            setSelectedDetailsIsVendor(false);
            setProjectDetailsPreviousScreen('unlockBids');
            setScreen('projectDetails');
          }}
          onCancelProject={() => {
            setSelectedCancelProjectCode(undefined);
            setCancelProjectPreviousScreen('unlockBids');
            setScreen('cancelProject');
          }}
        />
      ) : screen === 'confirmProceed' ? (
        <ConfirmProceedScreen
          bid={selectedVendor}
          onBack={() => setScreen('bidsReceived')}
          onPayNow={() => setScreen('myProjects')}
          onConflictRefreshProjects={() => setScreen('ongoingProjects')}
        />
      ) : screen === 'vendorProfile' ? (
        <ProfileScreen
          vendor={selectedVendor}
          vendorId={selectedVendorProfileId}
          onBack={() =>
            setScreen(
              selectedVendorProfileId && !selectedVendor
                ? 'customerOngoingDetails'
                : 'bidsReceived',
            )
          }
          onFinalize={() => setScreen('confirmProceed')}
        />
      ) : screen === 'projectDetails' ? (
        <ProjectDetailsScreen
          requirementId={
            selectedDetailsProjectCode ? undefined : selectedRequirementId
          }
          projectCode={selectedDetailsProjectCode}
          isVendor={selectedDetailsIsVendor}
          onBack={() => setScreen(projectDetailsPreviousScreen)}
          onEdit={(detail) => openPrefilledWizard(detail, 'edit')}
          onDuplicate={(cloned) => openPrefilledWizard(cloned, 'edit')}
          onViewBids={(detail) => {
            setSelectedRequirementId(detail.id);
            setSelectedRequirementTitle(detail.title);
            setScreen('bidsReceived');
          }}
          onCancelProject={(detail) => {
            if (detail) {
              setSelectedCancelProjectCode(undefined);
              setSelectedRequirementId(detail.id);
              setSelectedRequirementTitle(detail.title);
            } else if (selectedDetailsProjectCode) {
              setSelectedCancelProjectCode(selectedDetailsProjectCode);
            }
            setCancelProjectPreviousScreen('projectDetails');
            setScreen('cancelProject');
          }}
          onNeedHelp={() => setScreen('chats')}
        />
      ) : screen === 'cancelProject' ? (
        <CancelProjectScreen
          requirementId={
            selectedCancelProjectCode ? undefined : selectedRequirementId
          }
          projectCode={selectedCancelProjectCode}
          subtitle={
            selectedCancelProjectCode
              ? `${selectedOngoingProject?.title || 'Solar Project'} • ${selectedCancelProjectCode}`
              : selectedRequirementTitle
          }
          onBack={() => setScreen(cancelProjectPreviousScreen)}
          onSubmit={() => setScreen('myProjects')}
          onExplore={() => setScreen('myProjects')}
        />
      ) : screen === 'recommendation' ? (
        <RecommendationScreen
          onBack={() => setScreen('myProjects')}
        />
      ) : screen === 'requestReview' ? (
        <RequestReviewScreen
          onBack={() => setScreen('myProjects')}
          onAccept={() => setScreen('myProjects')}
        />
      ) : screen === 'postRequirement' ? (
        <LocationScreen
          headerTitle={
            reqDraft.mode === 'edit' ? 'Edit Requirement' : 'Post Requirement'
          }
          initialSelection={
            requirementSelection ?? {
              title: reqDraft.title,
              propertyType: reqDraft.propertyType,
              systemTypes: reqDraft.systemTypes,
            }
          }
          externalErrors={
            reqStepErrors?.step === 'postRequirement'
              ? reqStepErrors.errors
              : undefined
          }
          bannerMessage={
            reqStepErrors?.step === 'postRequirement'
              ? reqStepErrors.message
              : null
          }
          onDismissBanner={() => setReqStepErrors(null)}
          onDraftChange={selection => {
            setRequirementSelection(selection);
            updateReqDraft({
              currentStep: 'postRequirement',
              title: selection.title,
              propertyType: selection.propertyType,
              systemTypes: selection.systemTypes,
            });
          }}
          onBack={() =>
            setScreen(reqDraft.mode === 'edit' ? 'projectDetails' : 'dashboard')
          }
          onContinue={selection => {
            setReqStepErrors(null);
            setRequirementSelection(selection);
            updateReqDraft({
              currentStep: 'capacity',
              title: selection.title,
              propertyType: selection.propertyType,
              systemTypes: selection.systemTypes,
            });
            setScreen('capacity');
          }}
        />
      ) : screen === 'capacity' ? (
        <CapacityScreen
          headerTitle={
            reqDraft.mode === 'edit' ? 'Edit Requirement' : 'Post Requirement'
          }
          sectionTitle={
            (requirementSelection?.systemTypes ?? reqDraft.systemTypes).includes(
              'battery',
            )
              ? 'For Battery'
              : 'For Solar'
          }
          unit={
            (requirementSelection?.systemTypes ?? reqDraft.systemTypes).includes(
              'battery',
            )
              ? 'kWh'
              : 'kWp'
          }
          initialOption={capacityOption}
          initialCapacity={capacityValue}
          externalError={
            reqStepErrors?.step === 'capacity' ? reqStepErrors.message : null
          }
          onDismissError={() => setReqStepErrors(null)}
          onDraftChange={({ option, capacity }) => {
            setCapacityOption(option);
            setCapacityValue(capacity);
            updateReqDraft({
              currentStep: 'capacity',
              capacityOption: option,
              capacityKw: capacity,
            });
          }}
          onBack={() => {
            updateReqDraft({ currentStep: 'postRequirement' });
            setScreen('postRequirement');
          }}
          onContinue={({ option, capacity }) => {
            setReqStepErrors(null);
            setCapacityOption(option);
            setCapacityValue(capacity);
            updateReqDraft({
              currentStep: 'projectLocation',
              capacityOption: option,
              capacityKw: capacity,
            });
            setScreen('projectLocation');
          }}
        />
      ) : screen === 'projectLocation' ? (
        <ProjectLocation
          headerTitle={
            reqDraft.mode === 'edit' ? 'Edit Requirement' : 'Post Requirement'
          }
          initialLocation={{
            mode: reqDraft.locationMode,
            state: reqDraft.state,
            city: reqDraft.city,
            area: reqDraft.area,
            query: reqDraft.area,
            pincode: reqDraft.pincode,
          }}
          externalErrors={
            reqStepErrors?.step === 'projectLocation'
              ? reqStepErrors.errors
              : undefined
          }
          bannerMessage={
            reqStepErrors?.step === 'projectLocation'
              ? reqStepErrors.message
              : null
          }
          onDismissBanner={() => setReqStepErrors(null)}
          onDraftChange={loc => {
            updateReqDraft({
              currentStep: 'projectLocation',
              locationMode: loc.mode,
              state: loc.state,
              city: loc.city,
              area: loc.area,
              pincode: loc.pincode,
            });
          }}
          onBack={() => {
            updateReqDraft({ currentStep: 'capacity' });
            setScreen('capacity');
          }}
          onContinue={loc => {
            setReqStepErrors(null);
            updateReqDraft({
              currentStep: 'projectPhotos',
              locationMode: loc.mode,
              state: loc.state,
              city: loc.city,
              area: loc.area,
              pincode: loc.pincode,
            });
            setScreen('projectPhotos');
          }}
        />
      ) : screen === 'projectPhotos' ? (
        <ProjectPhotoScreen
          headerTitle={
            reqDraft.mode === 'edit' ? 'Edit Requirement' : 'Post Requirement'
          }
          capacityKnown={capacityOption === 'known'}
          requirementId={
            reqDraft.mode === 'edit' ? reqDraft.editingId : undefined
          }
          initialPhotos={reqDraft.photos}
          initialBills={reqDraft.electricityBills}
          initialNotes={reqDraft.notes}
          externalErrors={
            reqStepErrors?.step === 'projectPhotos'
              ? reqStepErrors.errors
              : undefined
          }
          bannerMessage={
            reqStepErrors?.step === 'projectPhotos'
              ? reqStepErrors.message
              : null
          }
          onDismissBanner={() => setReqStepErrors(null)}
          onDraftChange={({ photos, electricityBills, notes }) => {
            updateReqDraft({
              currentStep: 'projectPhotos',
              photos,
              electricityBills,
              notes,
            });
          }}
          onBack={() => {
            updateReqDraft({ currentStep: 'projectLocation' });
            setScreen('projectLocation');
          }}
          onContinue={({ photos, electricityBills, notes }) => {
            setReqStepErrors(null);
            const nextStep =
              capacityOption === 'unknown' ? 'payFees' : 'projectRequirements';
            if (nextStep === 'payFees') {
              feePaymentKeyRef.current = paymentGateway.createPaymentKey();
              pendingFeeRequirementIdRef.current = null;
            }
            updateReqDraft({
              currentStep: nextStep,
              photos,
              electricityBills,
              notes,
            });
            setScreen(nextStep);
          }}
        />
      ) : screen === 'payFees' ? (
        <PayFeesScreen
          loading={reqSubmitLoading}
          error={reqSubmitError}
          onDismissError={() => setReqSubmitError(null)}
          submitLabel={reqDraft.mode === 'edit' ? 'Save & Submit' : 'Pay Now'}
          locationTitle={[reqDraft.city, reqDraft.state]
            .filter(Boolean)
            .join(', ')}
          locationSubtitle={[reqDraft.area, reqDraft.pincode]
            .filter(Boolean)
            .join(' · ')}
          systemTitle={formatSolutionTypesLabel(reqDraft.systemTypes)}
          systemSubtitle={reqDraft.title}
          propertyTitle={
            reqDraft.propertyType
              ? `${reqDraft.propertyType.charAt(0).toUpperCase() + reqDraft.propertyType.slice(1)} Property`
              : 'Residential Property'
          }
          documents={[...reqDraft.photos, ...reqDraft.electricityBills].map(
            f => ({
              name: f.name,
              size: f.size
                ? `${Math.max(1, Math.round(f.size / 1024))} KB`
                : 'Attached',
            }),
          )}
          notes={reqDraft.notes}
          onBack={() => {
            updateReqDraft({ currentStep: 'projectPhotos' });
            setScreen('projectPhotos');
          }}
          onPayNow={handleSubmitRequirement}
          onEditLocation={() => setScreen('projectLocation')}
          onEditSpecifications={() => setScreen('postRequirement')}
          onEditDocuments={() => setScreen('projectPhotos')}
        />
      ) : screen === 'paymentSuccess' ? (
        <PaymentSuccessScreen onExplore={() => setScreen('dashboard')} />
      ) : screen === 'projectRequirements' ? (
        <ProjectRequirementsScreen
          data={{
            title: reqDraft.title,
            propertyType: reqDraft.propertyType,
            systemTypes: reqDraft.systemTypes,
            solarCapacity: reqDraft.capacityKw,
            state: reqDraft.state,
            city: reqDraft.city,
            area: reqDraft.area,
            pincode: reqDraft.pincode,
            photos: reqDraft.photos,
            notes: reqDraft.notes,
          }}
          loading={reqSubmitLoading}
          error={reqSubmitError}
          submitLabel={reqDraft.mode === 'edit' ? 'Save Changes' : 'Post Project'}
          onDismissError={() => setReqSubmitError(null)}
          onBack={() => {
            updateReqDraft({ currentStep: 'projectPhotos' });
            setScreen('projectPhotos');
          }}
          onEditLocation={() => setScreen('projectLocation')}
          onEditSystemSize={() => setScreen('capacity')}
          onEditSpecifications={() => setScreen('postRequirement')}
          onEditDocuments={() => setScreen('projectPhotos')}
          onPost={handleSubmitRequirement}
        />
      ) : screen === 'underReview' ? (
        <UnderReviewScreen onExplore={() => setScreen('dashboard')} />
      ) : screen === 'notifications' ? (
        <NotificationsScreen
          onBack={() => setScreen('dashboard')}
        />
      ) : (
        <CreateProfileScreen
          phoneNumber={customerPhone || phoneNumber}
          onContinue={(details) => {
            if (details.profileType === 'individual') {
              setCustomerName(details.fullName);
              setCustomerEmail(details.email);
            } else {
              setCustomerName(details.businessName);
              setCustomerEmail(details.businessEmail);
            }
            if (details.phone) {
              setCustomerPhone(details.phone);
            }
            auth.refreshSession().catch(() => {});
            setScreen('dashboard');
          }}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <SettingsProvider>
          <AuthProvider>
            <ChatProvider>
              <AppContent />
            </ChatProvider>
          </AuthProvider>
        </SettingsProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
