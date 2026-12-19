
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
import {
  SettingsProvider,
  useSettings,
} from './src/controllers/SettingsContext';
import { LanguageProvider, useLanguage } from './src/i18n/LanguageContext';
import { clearCustomerCache } from './src/api/customer';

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
import VendorAMCProjectDetailsScreen, {
  INITIAL_AMC_VISITS,
  SCHEDULED_AMC_VISITS,
  DEFAULT_VISITS,
  VisitItem,
} from './src/views/screens/Vendor/MyProjects/VendorAMCProjectDetailsScreen';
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
import CapacityScreen from './src/views/screens/Customer/PostProjectCapacity/CapacityScreen';
import ProjectLocation from './src/views/screens/Customer/PostProjectCapacity/ProjectLocation';
import ProjectPhotoScreen from './src/views/screens/Customer/PostProjectCapacity/ProjectPhotoScreen';
import ProjectRequirementsScreen from './src/views/screens/Customer/PostProjectCapacity/ProjectRequirements';
import PayFeesScreen from './src/views/screens/Customer/PostProjectCapacity/PayFeesScreen';
import PaymentSuccessScreen from './src/views/screens/Customer/PostProjectCapacity/PaymentSuccessScreen';
import UnderReviewScreen from './src/views/screens/Customer/PostProjectCapacity/UnderReview';
import ChatScreen from './src/views/screens/Customer/ChatScreen';
import CustomerProfileScreen from './src/views/screens/Customer/CustomerProfileScreen';

type AppScreen =
  | 'onboarding'
  | 'splash'
  | 'login'
  | 'verification'
  | 'joinAs'
  | 'role'
  | 'companyBusinessDetails'
  | 'selectSystems'
  | 'business'
  | 'bankAccount'
  | 'companyProfile'
  | 'submitted'
  | 'profile'
  | 'dashboard'
  | 'notifications'
  | 'myProjects'
  | 'pendingProjects'
  | 'awaitingBids'
  | 'ongoingProjects'
  | 'customerOngoingDetails'
  | 'completedProjects'
  | 'cancelledProjects'
  | 'bidsReceived'
  | 'unlockBids'
  | 'confirmProceed'
  | 'vendorProfile'
  | 'projectDetails'
  | 'cancelProject'
  | 'requestReview'
  | 'recommendation'
  | 'postRequirement'
  | 'capacity'
  | 'projectLocation'
  | 'projectPhotos'
  | 'projectRequirements'
  | 'payFees'
  | 'paymentSuccess'
  | 'underReview'
  | 'chats'
  | 'customerProfile'
  | 'vendorDashboard'
  | 'exploreMarketplace'
  | 'b2bPostRequirement'
  | 'b2bPostRequirementStep2'
  | 'b2bPostRequirementStep3'
  | 'b2bPostRequirementReview'
  | 'b2bPostUnderReview'
  | 'b2bCreateAvailableWanted'
  | 'b2bPostRequirementReviewAvailable'
  | 'b2bMyMarketplace'
  | 'b2bReviewOpportunity'
  | 'b2bSubmitBid'
  | 'b2bBidSubmittedSuccess'
  | 'b2bPendingReview'
  | 'b2bBidsReceived'
  | 'b2bReviewBidDetails'
  | 'b2bFinalizeVendor'
  | 'b2bVendorContactRequested'
  | 'b2bConfirmAndProceed'
  | 'b2bPaymentSuccess'
  | 'b2bProjectCompleted'
  | 'b2bProjectCancelled'
  | 'b2bMyProjects'
  | 'b2bOpportunityCompleted'
  | 'b2bRaiseDispute'
  | 'b2bDisputeSubmitted'
  | 'b2bMessages'
  | 'b2bChatDetail'
  | 'b2bNotifications'
  | 'vendorChats'
  | 'vendorAccount'
  | 'vendorCompanyInformation'
  | 'vendorKycDocuments'
  | 'vendorEditProfile'
  | 'vendorLanguage'
  | 'vendorMyReviews'
  | 'vendorManageAccounts'
  | 'vendorSavedBids'
  | 'vendorMyRevenue'
  | 'vendorDlpRequests'
  | 'vendorDisputes'
  | 'vendorBankAccountDetails'
  | 'myOpportunities'
  | 'reviewOpportunity'
  | 'submitBid'
  | 'bidSubmittedSuccess'
  | 'reportProject'
  | 'vendorMyProjects'
  | 'vendorProjectDetails'
  | 'vendorUpdateStatus'
  | 'milestoneCompleted'
  | 'vendorSubmitApproval'
  | 'vendorCompletionOtp'
  | 'vendorProjectCompleted'
  | 'vendorAmcProjectDetails'
  | 'vendorAmcScheduleVisit'
  | 'vendorAmcVisitScheduledSuccess'
  | 'vendorAmcUpdateVisitStatus'
  | 'vendorAmcVisitCompleted';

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

const PUBLIC_SCREENS = new Set<AppScreen>([
  'onboarding',
  'splash',
  'login',
  'verification',
  'joinAs',
]);

const CUSTOMER_SCREENS = new Set<AppScreen>([
  'profile',
  'dashboard',
  'notifications',
  'myProjects',
  'pendingProjects',
  'awaitingBids',
  'ongoingProjects',
  'customerOngoingDetails',
  'completedProjects',
  'cancelledProjects',
  'bidsReceived',
  'unlockBids',
  'confirmProceed',
  'vendorProfile',
  'projectDetails',
  'cancelProject',
  'requestReview',
  'recommendation',
  'postRequirement',
  'capacity',
  'projectLocation',
  'projectPhotos',
  'projectRequirements',
  'payFees',
  'paymentSuccess',
  'underReview',
  'chats',
  'customerProfile',
]);

const VENDOR_SCREENS = new Set<AppScreen>([
  'role',
  'companyBusinessDetails',
  'selectSystems',
  'business',
  'bankAccount',
  'companyProfile',
  'submitted',
  'vendorDashboard',
  'exploreMarketplace',
  'b2bPostRequirement',
  'b2bPostRequirementStep2',
  'b2bPostRequirementStep3',
  'b2bPostRequirementReview',
  'b2bPostUnderReview',
  'b2bCreateAvailableWanted',
  'b2bPostRequirementReviewAvailable',
  'b2bMyMarketplace',
  'b2bReviewOpportunity',
  'b2bSubmitBid',
  'b2bBidSubmittedSuccess',
  'b2bPendingReview',
  'b2bBidsReceived',
  'b2bReviewBidDetails',
  'b2bFinalizeVendor',
  'b2bVendorContactRequested',
  'b2bConfirmAndProceed',
  'b2bPaymentSuccess',
  'b2bProjectCompleted',
  'b2bProjectCancelled',
  'b2bMyProjects',
  'b2bOpportunityCompleted',
  'b2bRaiseDispute',
  'b2bDisputeSubmitted',
  'b2bMessages',
  'b2bChatDetail',
  'b2bNotifications',
  'vendorChats',
  'vendorAccount',
  'vendorCompanyInformation',
  'vendorKycDocuments',
  'vendorEditProfile',
  'vendorLanguage',
  'vendorMyReviews',
  'vendorManageAccounts',
  'vendorSavedBids',
  'vendorMyRevenue',
  'vendorDlpRequests',
  'vendorDisputes',
  'vendorBankAccountDetails',
  'myOpportunities',
  'reviewOpportunity',
  'submitBid',
  'bidSubmittedSuccess',
  'reportProject',
  'vendorMyProjects',
  'vendorProjectDetails',
  'vendorUpdateStatus',
  'milestoneCompleted',
  'vendorSubmitApproval',
  'vendorCompletionOtp',
  'vendorProjectCompleted',
  'vendorAmcProjectDetails',
  'vendorAmcScheduleVisit',
  'vendorAmcVisitScheduledSuccess',
  'vendorAmcUpdateVisitStatus',
  'vendorAmcVisitCompleted',
]);

export function resolveGuardedScreen(
  target: AppScreen,
  authStatus: AuthStatus,
  activeRole: UserRole | null,
): AppScreen {
  if (authStatus === 'signedOut') {
    return PUBLIC_SCREENS.has(target) ? target : 'login';
  }
  if (authStatus === 'signedIn') {
    if (activeRole === 'customer' && VENDOR_SCREENS.has(target)) {
      return 'dashboard';
    }
    if (activeRole === 'vendor' && CUSTOMER_SCREENS.has(target)) {
      return 'vendorDashboard';
    }
  }
  return target;
}

export function routeForAuthSession(
  role: UserRole | null,
  step?: NextStep | null,
  profileFlags?: MeData['profileFlags'],
): AppScreen {
  if (step === 'create_profile') {
    return role === 'vendor' ? 'role' : 'profile';
  }
  if (step === 'vendor_onboarding') {
    return 'role';
  }
  if (role === 'vendor') {
    if (profileFlags && profileFlags.vendorOnboardingComplete === false) {
      return 'role';
    }
    return 'vendorDashboard';
  }
  if (role === 'customer') {
    if (profileFlags && profileFlags.hasCustomerProfile === false) {
      return 'profile';
    }
    return 'dashboard';
  }
  return 'joinAs';
}

const INITIAL_PROJECT_MILESTONES: Milestone[] = [
  {
    id: 'm-1',
    title: 'Advance',
    subtitle: 'Due on completion of current stage',
    amount: '₹1,35,000',
    percentage: '50%',
    completed: false,
  },
  {
    id: 'm-2',
    title: 'Material Delivery',
    subtitle: 'Due on completion of current stage',
    amount: '₹1,08,000',
    percentage: '40%',
    completed: false,
  },
  {
    id: 'm-3',
    title: 'Installation Complete',
    subtitle: 'Due on completion of current stage',
    amount: '₹13,500',
    percentage: '5%',
    completed: false,
  },
  {
    id: 'm-4',
    title: 'Final approval',
    subtitle: 'Released after your OTP handover',
    amount: '₹13,500',
    percentage: '5%',
    completed: false,
  },
];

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
  const [selectedVendor, setSelectedVendor] = useState<BidItem | null>(null);
  const [selectedOngoingProject, setSelectedOngoingProject] = useState<{
    title: string;
    progressPercent: number;
  } | null>(null);
  const [projectDetailsPreviousScreen, setProjectDetailsPreviousScreen] = useState<AppScreen>('pendingProjects');
  const [cancelProjectPreviousScreen, setCancelProjectPreviousScreen] = useState<AppScreen>('bidsReceived');
  const [opportunityFilter, setOpportunityFilter] = useState<'All' | 'New' | 'Pending' | 'Won' | 'Lost'>('All');
  const [opportunityTab, setOpportunityTab] = useState<'new_jobs' | 'amc'>('new_jobs');
  const [selectedOpportunity, setSelectedOpportunity] = useState<any>(null);
  const [selectedVendorProject, setSelectedVendorProject] = useState<ProjectItem | null>(null);
  const [vendorProjectDetailsPreviousScreen, setVendorProjectDetailsPreviousScreen] = useState<AppScreen>('vendorMyProjects');
  const [vendorMyProjectsCategory, setVendorMyProjectsCategory] = useState<'new_jobs' | 'amc'>('new_jobs');
  const [updateStatusInitialStep, setUpdateStatusInitialStep] = useState<'upload' | 'paymentMode' | 'receipts' | 'allThreeCompleted'>('upload');
  const [projectMilestones, setProjectMilestones] = useState<Milestone[]>(INITIAL_PROJECT_MILESTONES);
  const [amcVisits, setAmcVisits] = useState<VisitItem[]>(INITIAL_AMC_VISITS);

  // Vendor linked bank accounts (local state only)
  const [vendorBankAccounts, setVendorBankAccounts] = useState<BankAccount[]>([
    {
      id: 'account-1',
      accountNumber: '7874763XXXXXXXXX',
      holderName: 'Ashok Singh',
      ifsc: 'HDFC0001354',
      bankName: 'HDFC',
      isPrimary: true,
    },
    {
      id: 'account-2',
      accountNumber: '984883XXXXXXXXX',
      holderName: 'Ashok Singh',
      ifsc: 'ICIC0001234',
      bankName: 'ICICI',
    },
  ]);
  const [bankAccountEditorMode, setBankAccountEditorMode] = useState<
    'edit' | 'add'
  >('add');
  const [editingBankAccountId, setEditingBankAccountId] = useState<
    string | null
  >(null);

  const { setLanguage } = useLanguage();

  // Sync user profile fields & handle session restore / auth:expired transitions
  useEffect(() => {
    const prev = prevAuthStatusRef.current;
    prevAuthStatusRef.current = auth.status;

    if (auth.status === 'signedIn') {
      if (auth.user) {
        setCustomerName(auth.user.name ?? '');
        setCustomerEmail(auth.user.email ?? '');
        setCustomerPhone(auth.user.phone ?? '');
        setCustomerAvatarUrl(auth.user.avatarUrl ?? undefined);
      }
      if (prev === 'loading') {
        setScreenRaw(
          routeForAuthSession(auth.activeRole, auth.nextStep, auth.profileFlags),
        );
      } else {
        setScreenRaw((cur) =>
          resolveGuardedScreen(cur, auth.status, auth.activeRole),
        );
      }
    } else if (auth.status === 'signedOut' && prev !== 'loading') {
      clearCustomerCache();
      setPhoneNumber('');
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setCustomerAvatarUrl(undefined);
      setScreenRaw((cur) => (PUBLIC_SCREENS.has(cur) ? cur : 'login'));
    }
  }, [auth.status, auth.user, auth.activeRole, auth.nextStep, auth.profileFlags]);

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
          setScreenRaw(
            routeForAuthSession(roleRes.activeRole, roleRes.nextStep),
          );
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
        setScreenRaw(routeForAuthSession(res.activeRole, res.nextStep));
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
        setScreenRaw(
          routeForAuthSession(res.activeRole ?? targetRole, res.nextStep),
        );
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
            setScreen('reviewOpportunity');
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
        <VendorSavedBidsScreen onBack={() => setScreen('vendorAccount')} />
      ) : screen === 'vendorMyRevenue' ? (
        <VendorMyRevenueScreen onBack={() => setScreen('vendorAccount')} />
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
          onCheckRevenue={() => setScreen('vendorDashboard')}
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
          initialValue={
            bankAccountEditorMode === 'edit'
              ? vendorBankAccounts.find(
                (account) => account.id === editingBankAccountId,
              )
              : undefined
          }
          onBack={() => setScreen('vendorManageAccounts')}
          onSave={(details) => {
            if (bankAccountEditorMode === 'edit' && editingBankAccountId) {
              setVendorBankAccounts((prev) =>
                prev.map((account) =>
                  account.id === editingBankAccountId
                    ? { ...account, ...details }
                    : account,
                ),
              );
            } else {
              setVendorBankAccounts((prev) => [
                ...prev,
                { id: `account-${Date.now()}`, ...details },
              ]);
            }
            setScreen('vendorManageAccounts');
          }}
        />
      ) : screen === 'vendorChats' ? (
        <VendorChatScreen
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
            setScreen('reviewOpportunity');
          }}
          onViewProject={(item) => {
            setSelectedOpportunity(item);
            setScreen('reviewOpportunity');
          }}
        />
      ) : screen === 'reviewOpportunity' ? (
        <ReviewOpportunityScreen
          opportunity={selectedOpportunity}
          onBack={() => setScreen('myOpportunities')}
          onAskQuestion={() => setScreen('chats')}
          onSubmitBid={() => setScreen('submitBid')}
          onReportProject={() => setScreen('reportProject')}
          onEditBid={() => {
            if (selectedOpportunity) {
              setSelectedOpportunity({
                ...selectedOpportunity,
                pendingStatus: 'approved',
              });
            }
          }}
          onDeleteBid={() => setScreen('myOpportunities')}
          onNeedHelp={() => setScreen('chats')}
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
              progress: isCompleted ? 100 : (proj.progress || 0),
              progressLabel: isCompleted ? '100% Completed' : (proj.progressLabel || '0% Completed'),
            });
            if (isCompleted) {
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
            } else {
              setProjectMilestones(INITIAL_PROJECT_MILESTONES);
            }
            setVendorProjectDetailsPreviousScreen('vendorMyProjects');
            setScreen('vendorProjectDetails');
          }}
        />
      ) : screen === 'vendorProjectDetails' ? (
        <VendorProjectDetailsScreen
          project={selectedVendorProject}
          milestones={projectMilestones}
          onToggleMilestone={(id) => {
            setProjectMilestones((prev) =>
              prev.map((m) => {
                if (m.id === id) {
                  const nextCompleted = !m.completed;
                  return {
                    ...m,
                    completed: nextCompleted,
                    date: nextCompleted ? '12 Aug' : undefined,
                    linkText: nextCompleted ? 'Receipt available' : undefined,
                    linkAction: nextCompleted ? 'receiptAvailable' : undefined,
                    subtitle: nextCompleted
                      ? '12 Aug • Receipt available'
                      : m.id === 'm-4'
                        ? 'Released after your OTP handover'
                        : 'Due on completion of current stage',
                    remainingBalance: undefined,
                  };
                }
                return m;
              })
            );
          }}
          onBack={() => setScreen(vendorProjectDetailsPreviousScreen)}
          onChat={() => setScreen('vendorChats')}
          onUpdateMilestoneStatus={() => {
            const isAllTwo =
              projectMilestones.some((m) => m.id === 'm-1' && m.completed) &&
              projectMilestones.some((m) => m.id === 'm-2' && m.completed);
            const hasFirstCompleted = projectMilestones.some(
              (m) => m.id === 'm-1' && m.completed,
            );
            if (isAllTwo) {
              setUpdateStatusInitialStep('allThreeCompleted');
            } else if (hasFirstCompleted) {
              setUpdateStatusInitialStep('paymentMode');
            } else {
              setUpdateStatusInitialStep('upload');
            }
            setScreen('vendorUpdateStatus');
          }}
          onViewMilestoneDetail={() => {
            const isAllTwo =
              projectMilestones.some((m) => m.id === 'm-1' && m.completed) &&
              projectMilestones.some((m) => m.id === 'm-2' && m.completed);
            if (isAllTwo) {
              setUpdateStatusInitialStep('allThreeCompleted');
            } else {
              setUpdateStatusInitialStep('paymentMode');
            }
            setScreen('vendorUpdateStatus');
          }}
          onViewProjectDetails={() => {
            setProjectDetailsPreviousScreen('vendorProjectDetails');
            setScreen('projectDetails');
          }}
          onRaiseDispute={() => setScreen('reportProject')}
          onNeedHelp={() => setScreen('vendorChats')}
        />
      ) : screen === 'vendorUpdateStatus' ? (
        <UpdateStatusScreen
          project={selectedVendorProject}
          initialStep={updateStatusInitialStep}
          isMilestoneCompleted={projectMilestones.some((m) => m.id === 'm-1' && m.completed)}
          isAllThreeCompleted={
            projectMilestones.some((m) => m.id === 'm-1' && m.completed) &&
            projectMilestones.some((m) => m.id === 'm-2' && m.completed)
          }
          onBack={() => setScreen('vendorProjectDetails')}
          onNeedHelp={() => setScreen('chats')}
          onCheckRevenue={() => setScreen('vendorDashboard')}
          onContinue={() => {
            setScreen('vendorSubmitApproval');
          }}
          onMarkAsCompleted={(details) => {
            const hasFirstCompleted = projectMilestones.some(
              (m) => m.id === 'm-1' && m.completed,
            );
            if (hasFirstCompleted) {
              setProjectMilestones([
                {
                  id: 'm-1',
                  title: 'Advance',
                  subtitle: '12 Aug • Receipt available',
                  date: '12 Aug',
                  linkText: 'Receipt available',
                  linkAction: 'receiptAvailable',
                  amount: '₹1,35,000',
                  percentage: '50%',
                  completed: true,
                },
                {
                  id: 'm-2',
                  title: 'Material Delivery',
                  subtitle: '12 Aug • Receipt available',
                  date: '12 Aug',
                  linkText: 'Receipt available',
                  linkAction: 'receiptAvailable',
                  amount: '₹1,08,000',
                  percentage: '40%',
                  completed: true,
                },
                {
                  id: 'm-3',
                  title: 'Installation Complete',
                  subtitle: 'Due on completion of current stage',
                  amount: '₹13,500',
                  percentage: '5%',
                  completed: false,
                },
                {
                  id: 'm-4',
                  title: 'Final approval',
                  subtitle: 'Released after your OTP handover',
                  amount: '₹13,500',
                  percentage: '5%',
                  completed: false,
                },
              ]);
            } else {
              const isPartial = details ? details.paymentType === 'partial' : true;
              const remaining = details?.remainingBalance || (isPartial ? '₹70,000' : '');

              setProjectMilestones([
                {
                  id: 'm-1',
                  title: 'Advance',
                  subtitle: '12 Aug • View Detail',
                  date: '12 Aug',
                  linkText: 'View Detail',
                  linkAction: 'viewDetail',
                  amount: '₹1,35,000',
                  percentage: '50%',
                  completed: true,
                  remainingBalance: isPartial ? remaining : undefined,
                },
                {
                  id: 'm-2',
                  title: 'Material Delivery',
                  subtitle: '12 Aug • Receipt available',
                  date: '12 Aug',
                  linkText: 'Receipt available',
                  linkAction: 'receiptAvailable',
                  amount: '₹1,08,000',
                  percentage: '40%',
                  completed: false,
                },
                {
                  id: 'm-3',
                  title: 'Installation Complete',
                  subtitle: 'Due on completion of current stage',
                  amount: '₹13,500',
                  percentage: '5%',
                  completed: false,
                },
                {
                  id: 'm-4',
                  title: 'Final approval',
                  subtitle: 'Released after your OTP handover',
                  amount: '₹13,500',
                  percentage: '5%',
                  completed: false,
                },
              ]);
            }
            setScreen('milestoneCompleted');
          }}
        />
      ) : screen === 'milestoneCompleted' ? (
        <MilestoneCompletedScreen
          onGoBack={() => setScreen('vendorProjectDetails')}
        />
      ) : screen === 'vendorSubmitApproval' ? (
        <SubmitForApprovalScreen
          onBack={() => setScreen('vendorUpdateStatus')}
          onNo={() => setScreen('vendorProjectDetails')}
          onYesContinue={() => setScreen('vendorCompletionOtp')}
          onUploadDocuments={() => { }}
        />
      ) : screen === 'vendorCompletionOtp' ? (
        <CompletionOtpScreen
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
          project={selectedVendorProject}
          visits={amcVisits}
          onToggleVisit={(id) => {
            setAmcVisits((prev) =>
              prev.map((v) => (v.id === id ? { ...v, completed: !v.completed } : v))
            );
          }}
          onScheduleVisit={() => setScreen('vendorAmcScheduleVisit')}
          onBack={() => setScreen('vendorMyProjects')}
          onChat={() => setScreen('vendorChats')}
          onUpdateVisitStatus={() => setScreen('vendorAmcUpdateVisitStatus')}
          onViewProjectDetails={() => {
            setProjectDetailsPreviousScreen('vendorAmcProjectDetails');
            setScreen('projectDetails');
          }}
          onRaiseDispute={() => setScreen('reportProject')}
          onNeedHelp={() => setScreen('vendorChats')}
        />
      ) : screen === 'vendorAmcScheduleVisit' ? (
        <VendorAMCScheduleVisitScreen
          project={selectedVendorProject}
          onBack={() => setScreen('vendorAmcProjectDetails')}
          onSubmit={() => setScreen('vendorAmcVisitScheduledSuccess')}
        />
      ) : screen === 'vendorAmcVisitScheduledSuccess' ? (
        <VendorAMCVisitScheduledSuccessScreen
          onGoBack={() => {
            setAmcVisits(SCHEDULED_AMC_VISITS);
            setScreen('vendorAmcProjectDetails');
          }}
        />
      ) : screen === 'vendorAmcUpdateVisitStatus' ? (
        <VendorAMCUpdateVisitStatusScreen
          project={selectedVendorProject}
          currentVisitNumber={2}
          completedVisitsCount={amcVisits.filter((v) => v.completed).length}
          totalVisitsCount={amcVisits.length || 6}
          onBack={() => setScreen('vendorAmcProjectDetails')}
          onCompleteVisit={(data) => {
            const rawDate = data?.nextVisitDate?.trim();
            let formattedDate = '26 Sep';
            if (rawDate) {
              const parts = rawDate.split(/[/.-]/);
              if (parts.length >= 2) {
                const day = parseInt(parts[0], 10);
                const monthNum = parseInt(parts[1], 10) - 1;
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                if (!isNaN(day) && monthNum >= 0 && monthNum < 12) {
                  formattedDate = `${day} ${months[monthNum]}`;
                } else {
                  formattedDate = rawDate;
                }
              } else {
                formattedDate = rawDate;
              }
            }

            setAmcVisits((prev) =>
              prev.map((v) => {
                if (v.id === 'v-2') {
                  return {
                    ...v,
                    completed: true,
                    subtitle: formattedDate,
                    statusBadge: 'You Scheduled',
                  };
                }
                if (v.id === 'v-3') {
                  return {
                    ...v,
                    subtitle: formattedDate,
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
          onPostRequirement={() => setScreen('postRequirement')}
          onNavigateProjects={() => setScreen('myProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
        />
      ) : screen === 'myProjects' ? (
        <RequestScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={() => setScreen('postRequirement')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onOpenReview={() => setScreen('requestReview')}
          onOpenUnderReview={() => setScreen('recommendation')}
          onCardPress={(proj: any) => {
            setSelectedVendorProject({
              id: proj.id || 'proj-1',
              title: proj.title || 'Solar Array - 10 kW',
              subtitle: proj.specs || proj.subtitle || '5 kW • Residential • Chandigarh',
              category: 'new_jobs',
              status: 'ongoing',
              progress: 0,
              progressLabel: '0% Completed',
            });
            setProjectMilestones(INITIAL_PROJECT_MILESTONES);
            setVendorProjectDetailsPreviousScreen('myProjects');
            setScreen('vendorProjectDetails');
          }}
        />
      ) : screen === 'pendingProjects' ? (
        <PendingScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={() => setScreen('postRequirement')}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onCardPress={() => {
            setProjectDetailsPreviousScreen('pendingProjects');
            setScreen('projectDetails');
          }}
        />
      ) : screen === 'awaitingBids' ? (
        <AwaitingBidsScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={() => setScreen('postRequirement')}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenOngoing={() => setScreen('ongoingProjects')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onCardPress={() => setScreen('bidsReceived')}
        />
      ) : screen === 'ongoingProjects' ? (
        <OngoingScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={() => setScreen('postRequirement')}
          onOpenRequests={() => setScreen('myProjects')}
          onOpenPending={() => setScreen('pendingProjects')}
          onOpenAwaitingBids={() => setScreen('awaitingBids')}
          onOpenCompleted={() => setScreen('completedProjects')}
          onOpenCancelled={() => setScreen('cancelledProjects')}
          onOpenChats={() => setScreen('chats')}
          onOpenProfile={() => setScreen('customerProfile')}
          onCardPress={(proj) => {
            setSelectedOngoingProject({
              title: proj.title.replace(/\n/g, ' '),
              progressPercent: proj.progressPercent,
            });
            setScreen('customerOngoingDetails');
          }}
        />
      ) : screen === 'customerOngoingDetails' ? (
        <ProjectCompletedScreen
          onBack={() => setScreen('ongoingProjects')}
          projectTitle={selectedOngoingProject?.title || 'Rooftop Solar'}
          progressPercent={selectedOngoingProject?.progressPercent ?? 65}
          onChat={() => setScreen('chats')}
          onViewVendorProfile={() => setScreen('vendorProfile')}
          onCancelProject={() => {
            setCancelProjectPreviousScreen('customerOngoingDetails');
            setScreen('cancelProject');
          }}
          onNeedHelp={() => setScreen('chats')}
        />
      ) : screen === 'completedProjects' ? (
        <CompletedScreen
          onNavigateHome={() => setScreen('dashboard')}
          onPostRequirement={() => setScreen('postRequirement')}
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
          onPostRequirement={() => setScreen('postRequirement')}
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
          onBack={() => setScreen('awaitingBids')}
          onUnlockBids={() => setScreen('unlockBids')}
          onAskQuestion={() => setScreen('chats')}
          onNeedHelp={() => setScreen('chats')}
          onFinalize={() => {
            setSelectedVendor(null);
            setScreen('confirmProceed');
          }}
          onSelectVendor={() => {
            setSelectedVendor(null);
            setScreen('vendorProfile');
          }}
          onViewProjectDetails={() => {
            setProjectDetailsPreviousScreen('bidsReceived');
            setScreen('projectDetails');
          }}
          onCancelProject={() => {
            setCancelProjectPreviousScreen('bidsReceived');
            setScreen('cancelProject');
          }}
        />
      ) : screen === 'unlockBids' ? (
        <UnlockBidsScreen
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
            setProjectDetailsPreviousScreen('unlockBids');
            setScreen('projectDetails');
          }}
          onCancelProject={() => {
            setCancelProjectPreviousScreen('unlockBids');
            setScreen('cancelProject');
          }}
        />
      ) : screen === 'confirmProceed' ? (
        <ConfirmProceedScreen
          bid={selectedVendor}
          onBack={() => setScreen('unlockBids')}
          onPayNow={() => setScreen('myProjects')}
        />
      ) : screen === 'vendorProfile' ? (
        <ProfileScreen
          vendor={selectedVendor}
          onBack={() => setScreen('unlockBids')}
        />
      ) : screen === 'projectDetails' ? (
        <ProjectDetailsScreen
          onBack={() => setScreen(projectDetailsPreviousScreen)}
          onCancelProject={() => {
            setCancelProjectPreviousScreen('projectDetails');
            setScreen('cancelProject');
          }}
          onNeedHelp={() => setScreen('chats')}
        />
      ) : screen === 'cancelProject' ? (
        <CancelProjectScreen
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
          initialSelection={requirementSelection ?? undefined}
          onBack={() => setScreen('dashboard')}
          onContinue={selection => {
            setRequirementSelection(selection);
            setScreen('capacity');
          }}
        />
      ) : screen === 'capacity' ? (
        <CapacityScreen
          sectionTitle={
            requirementSelection?.systemTypes.includes('battery')
              ? 'For Battery'
              : 'For Solar'
          }
          unit={
            requirementSelection?.systemTypes.includes('battery')
              ? 'kWh'
              : 'kWp'
          }
          initialOption={capacityOption}
          initialCapacity={capacityValue}
          onBack={() => setScreen('postRequirement')}
          onContinue={({ option, capacity }) => {
            setCapacityOption(option);
            setCapacityValue(capacity);
            setScreen('projectLocation');
          }}
        />
      ) : screen === 'projectLocation' ? (
        <ProjectLocation
          onBack={() => setScreen('capacity')}
          onContinue={() => setScreen('projectPhotos')}
        />
      ) : screen === 'projectPhotos' ? (
        <ProjectPhotoScreen
          onBack={() => setScreen('projectLocation')}
          onContinue={() => {
            if (capacityOption === 'unknown') {
              setScreen('payFees');
            } else {
              setScreen('projectRequirements');
            }
          }}
        />
      ) : screen === 'payFees' ? (
        <PayFeesScreen
          onBack={() => setScreen('projectPhotos')}
          onPayNow={() => setScreen('paymentSuccess')}
          onEditLocation={() => setScreen('projectLocation')}
          onEditSpecifications={() => setScreen('postRequirement')}
          onEditDocuments={() => setScreen('projectPhotos')}
        />
      ) : screen === 'paymentSuccess' ? (
        <PaymentSuccessScreen onExplore={() => setScreen('dashboard')} />
      ) : screen === 'projectRequirements' ? (
        <ProjectRequirementsScreen
          onBack={() => setScreen('projectPhotos')}
          onPost={() => setScreen('underReview')}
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
            <AppContent />
          </AuthProvider>
        </SettingsProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
