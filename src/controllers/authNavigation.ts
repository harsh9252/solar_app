import type { MeData, NextStep, UserRole } from '../api/auth';
import type { AuthStatus } from './AuthContext';

export type AppScreen =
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

export const PUBLIC_SCREENS = new Set<AppScreen>([
  'onboarding',
  'splash',
  'login',
  'verification',
  'joinAs',
]);

export const CUSTOMER_SCREENS = new Set<AppScreen>([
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

export const VENDOR_SCREENS = new Set<AppScreen>([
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
