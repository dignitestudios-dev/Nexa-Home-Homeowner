"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Search, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import React from "react";
import TopHeading from "./ui/top-heading";
import { useGetOwnUser, useGetCategories, useGetParentCategories, useGetAddresses, useSetDefaultAddress, useGetJobsCount, useGetRecentActivityCategories, useGetJobs, type Category } from "@/features/user/hooks";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import CategoriesTab from "./categories-tab";
import OnGoingServicesTab from "./ongoing-services-tab";
import CustomSelect from "@/components/global/custom-select";
import { Skeleton } from "@/components/ui/skeleton";
import SearchInput from "./ui/search-input";
import { useUpdateFcmToken } from "@/features/auth/hooks";
import { getFcmToken } from '@/lib/firebase';
import { useTutorialTour } from "@/hooks/use-tutorial-tour";
import { isTutorialCompleted, setTutorialCompleted } from "@/lib/tutorial";
import { toast } from "sonner";
import DashboardSkeleton from "./dashboard-skeleton";

type Props = {};

const tabs = ["Home", "Ongoing", "Completed"];

const recentActivities = [
  {
    title: "Landscaping",
    imageClass:
      "bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-200 via-slate-100 to-slate-200",
  },
  {
    title: "Pool Cleaning",
    imageClass:
      "bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-cyan-200 via-sky-100 to-slate-200",
  },
  {
    title: "Fence Installation",
    imageClass:
      "bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-200 via-orange-100 to-slate-200",
  },
  {
    title: "Pest Control",
    imageClass:
      "bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-emerald-200 via-emerald-100 to-slate-200",
  },
  {
    title: "Gutter Cleaning",
    imageClass:
      "bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-300 via-slate-100 to-slate-200",
  },
];

const Dashboard = (props: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get("tab");

  const activeTab =
    tabs.find(
      (t) => t.toLowerCase() === tabParam?.toLowerCase()
    ) ?? "Home";

  const handleTabChange = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());

    params.set("tab", tab.toLowerCase());

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };
  const [emailPopupOpen, setEmailPopupOpen] = useState(false);
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [search, setSearch] = useState("");
  const [jobsCountPopupOpen, setJobsCountPopupOpen] = useState(false);
  const { data: userData, isLoading: isUserLoading } = useGetOwnUser();
  const { data: addressData } = useGetAddresses();
  const { mutate: updateFcmToken } = useUpdateFcmToken()
  const { mutate: setDefaultAddress, isPending: isSettingDefault } = useSetDefaultAddress({
    onSuccess: () => {
      setIsLocationDialogOpen(false);
    },
  });

  // Fetch jobs count — enabled only once per session when user data is ready
  const hasShownJobsPopup = typeof window !== 'undefined' && sessionStorage.getItem('jobs-count-popup-shown') === 'true';
  const { data: jobsCountData } = useGetJobsCount(!isUserLoading && !!userData?.data && !hasShownJobsPopup);

  // Fetch ongoing jobs to get confirmExpertCount indicator
  const { data: ongoingJobsData } = useGetJobs({
    tab: "ongoing",
    page: 1,
    limit: 12,
    search: activeTab === "Ongoing" ? search : "",
  });
  const confirmExpertCount = ongoingJobsData?.data?.confirmExpertCount;

  const addresses = addressData?.data?.addresses || [];
  const defaultAddress = addresses.find((addr) => addr.isDefault);
  const addressText = defaultAddress
    ? `${defaultAddress.label}, ${defaultAddress.zipCode}`
    : "Select Location";

  // Paginated Parent Categories & Subcategories state & queries
  const [categoryPage, setCategoryPage] = useState(1);
  const [subCategoryPage, setSubCategoryPage] = useState(1);
  const [selectedParentCategory, setSelectedParentCategory] = useState<Category | null>(null);

  const { data: parentCategoryData, isLoading: isParentCategoriesLoading } = useGetParentCategories({
    page: categoryPage,
    limit: 15,
  });

  const { data: subCategoryData, isLoading: isSubCategoriesLoading } = useGetCategories(
    {
      page: subCategoryPage,
      limit: 15,
      parentId: selectedParentCategory?._id,
    },
    { enabled: !!selectedParentCategory?._id }
  );

  const { data: recentActivityData, isLoading: isRecentActivityLoading } = useGetRecentActivityCategories();
  const recentActivityCategories = recentActivityData?.data ?? [];

  const isCategoriesLoading = selectedParentCategory
    ? isSubCategoriesLoading
    : isParentCategoriesLoading;
  const categoryDocs = selectedParentCategory
    ? (subCategoryData?.data || [])
    : (parentCategoryData?.data || []);
  const activeCategoryPage = selectedParentCategory ? subCategoryPage : categoryPage;
  const setActiveCategoryPage = selectedParentCategory ? setSubCategoryPage : setCategoryPage;
  const totalPages = selectedParentCategory
    ? (subCategoryData?.pagination?.totalPages || 1)
    : (parentCategoryData?.pagination?.totalPages || 1);

  const handleSelectParentCategory = (category: Category) => {
    setSelectedParentCategory(category);
    setSubCategoryPage(1);
  };

  const handleBackToParents = () => {
    setSelectedParentCategory(null);
    setSubCategoryPage(1);
  };
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const carouselItems = recentActivityCategories;

  const scrollCarousel = (direction: number) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ left: direction * 252, behavior: "smooth" });
  };

  const hasEmail = !!userData?.data?.contactEmail;

  const handleFindExpert = (path = "/find-expert/search") => {
    if (!hasEmail) {
      setEmailPopupOpen(true);
      return;
    }
    router.push(path);
  };

  useEffect(() => {
    if (isLocationDialogOpen && defaultAddress) {
      setSelectedAddressId(defaultAddress._id);
    }
  }, [isLocationDialogOpen, defaultAddress]);

  useEffect(() => {
    if (isUserLoading || !userData?.data) return;
    const hasShown = sessionStorage.getItem("email-popup-shown");
    if (userData.data.contactEmail === null && hasShown === "false") {
      setEmailPopupOpen(true);

      sessionStorage.setItem("email-popup-shown", "true");
      console.log(emailPopupOpen)
    }
  }, [isUserLoading, userData]);

  // Show jobs-count popup once per login session
  useEffect(() => {
    if (!jobsCountData) return;
    const alreadyShown = sessionStorage.getItem('jobs-count-popup-shown') === 'true';
    if (!alreadyShown && jobsCountData.data?.count > 0) {
      setJobsCountPopupOpen(true);
      sessionStorage.setItem('jobs-count-popup-shown', 'true');
    } else if (!alreadyShown) {
      // count is 0 — still mark as shown so we don't refetch
      sessionStorage.setItem('jobs-count-popup-shown', 'true');
    }
  }, [jobsCountData, hasShownJobsPopup]);

  const [isTutorialActive, setIsTutorialActive] = useState(false);
  const startParam = searchParams.get("startTutorial");
  const isTutorialOngoing =
    isTutorialActive ||
    startParam === "ongoing" ||
    startParam === "completed" ||
    startParam === "true";

  const { startDashboardTour } = useTutorialTour();

  // Show tutorial once on first signup / login or when ?startTutorial=...
  useEffect(() => {
    if (isUserLoading || !userData?.data) return;
    if (emailPopupOpen || jobsCountPopupOpen || isLocationDialogOpen) return;

    const userId = userData.data._id;
    const completed = isTutorialCompleted(userId);

    if (startParam === "find-expert") {
      setIsTutorialActive(true);
      const timer = setTimeout(() => {
        startDashboardTour({
          userId,
          handleTabChange,
          initialStepIndex: 7,
        });
      }, 400);
      return () => clearTimeout(timer);
    } else if (startParam === "completed") {
      setIsTutorialActive(true);
      const timer = setTimeout(() => {
        startDashboardTour({
          userId,
          handleTabChange,
          initialStepIndex: 6,
        });
      }, 400);
      return () => clearTimeout(timer);
    } else if (startParam === "ongoing") {
      setIsTutorialActive(true);
      const timer = setTimeout(() => {
        startDashboardTour({
          userId,
          handleTabChange,
          initialStepIndex: 3,
        });
      }, 400);
      return () => clearTimeout(timer);
    } else if (startParam === "true" || !completed) {
      setIsTutorialActive(true);
      const timer = setTimeout(() => {
        startDashboardTour({
          userId,
          handleTabChange,
          initialStepIndex: 0,
        });
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [
    isUserLoading,
    userData,
    startParam,
    emailPopupOpen,
    jobsCountPopupOpen,
    isLocationDialogOpen,
    startDashboardTour,
  ]);

  useEffect(() => {
    if (isUserLoading || !userData?.data) return
    const userId = userData.data._id
    const alreadyRegistered = sessionStorage.getItem(`fcm-token-registered:${userId}`) === 'true'
    if (alreadyRegistered) return

    getFcmToken().then((token) => {
      if (!token) return
      updateFcmToken(
        { fcmToken: token },
        {
          onSuccess: () => {
            sessionStorage.setItem(`fcm-token-registered:${userId}`, 'true')
          },
        }
      )
    })
  }, [isUserLoading, userData])


  if (isUserLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div id="tutorial-dashboard-container" className="max-w-[1230px] mx-auto py-5 space-y-10 px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <TopHeading title={`Welcome ${userData?.data.name}`} />
          <p className="text-gray-400" >What do you need help with?</p>
          <button
            onClick={() => setIsLocationDialogOpen(true)}
            className="flex items-center gap-1.5 text-xl text-slate-600 mt-1 hover:text-[#005864] transition-colors focus:outline-none"
          >
            {addressText}
            <span className="text-[12px] mt-1 text-slate-600"><svg width="14" height="9" viewBox="0 0 14 9" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M1.94002 0C1.10235 0 0.404289 0.520661 0.125065 1.26446C-0.15416 2.00826 0.0552587 2.75207 0.543901 3.34711L5.50013 8.40496C5.84916 8.77686 6.3378 9 6.89625 9C7.38489 9 7.87354 8.85124 8.22257 8.47934L13.3882 3.42149C13.9467 2.90083 14.1561 2.08264 13.8769 1.33884C13.5278 0.520661 12.8298 0 11.9921 0H1.94002Z" fill="#181818" fill-opacity="0.8" />
            </svg>
            </span>
          </button>
        </div>
        <div className="flex lg:flex-row flex-col-reverse items-center gap-4">

          {(activeTab == "Ongoing" || activeTab == "Completed") && <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search"
          />}
          <Button id="tutorial-find-expert-btn" onClick={() => handleFindExpert()} className="flex items-center cursor-pointer w-full lg:w-[172px] gap-2 px-5" variant="primary">
            <Search size={18} />
            Find an Expert
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        <div id="tutorial-dashboard-tabs" className="w-full max-w-[510px] rounded-[12px] bg-[#F8F8F8] p-1">
          <div className="grid grid-cols-3 gap-2">
            {tabs.map((tab) => {
              const active = tab === activeTab;
              const tabId =
                tab === "Home"
                  ? "tutorial-home-tab-btn"
                  : tab === "Ongoing"
                  ? "tutorial-ongoing-tab-btn"
                  : "tutorial-completed-tab-btn";
              return (
                <button
                  key={tab}
                  id={tabId}
                  type="button"
                  onClick={() => handleTabChange(tab)}
                  className={cn(
                    "min-h-[38px] rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-0 focus:ring-[#005864]/20 flex items-center justify-center gap-1.5 cursor-pointer",
                    active
                      ? "bg-[#005864] text-white shadow-sm"
                      : "bg-white text-[#005864] hover:bg-slate-100",
                  )}
                >
                  <span>{tab}</span>
                  {tab === "Ongoing" && (
                    (isTutorialOngoing || (typeof confirmExpertCount === "number" && confirmExpertCount > 0)) && (
                      <span className="inline-flex items-center justify-center text-xs font-semibold px-1.5 min-w-[20px] h-5 rounded-full bg-[#FF0000] text-white">
                        {isTutorialOngoing ? 3 : confirmExpertCount}
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {activeTab == "Home" &&
        (
          <CategoriesTab
            carouselItems={carouselItems}
            isCategoriesLoading={isCategoriesLoading}
            categoryDocs={categoryDocs}
            scrollContainerRef={scrollContainerRef}
            scrollCarousel={scrollCarousel}
            categoryPage={activeCategoryPage}
            setCategoryPage={setActiveCategoryPage}
            totalPages={totalPages}
            onCategoryClick={handleFindExpert}
            selectedParentCategory={selectedParentCategory}
            onSelectParentCategory={handleSelectParentCategory}
            onBackToParents={handleBackToParents}
          />
        )

      }
      {activeTab === 'Ongoing' && (
        <OnGoingServicesTab
          tab="ongoing"
          search={search}
          isTutorialMode={isTutorialOngoing}
        />
      )}
      {activeTab === 'Completed' && (
        <OnGoingServicesTab
          tab="completed"
          search={search}
          isTutorialMode={isTutorialOngoing}
        />
      )}
      <Dialog open={emailPopupOpen} onOpenChange={setEmailPopupOpen}>
        <DialogContent className="sm:max-w-[400px] border-none p-0  rounded-[24px] bg-white flex flex-col items-center select-none outline-none">
          {/* Circular green/teal background check icon */}
          <div className="w-full bg-[#005864]/10 p-5 rounded-t-[24px] flex items-center justify-center" >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#005864] text-white  shadow-sm">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          </div>

          <DialogTitle className="text-[24px] -mb-4 px-6 font-bold text-[#181818] text-center tracking-tight">
            Add Email
          </DialogTitle>

          <DialogDescription className="text-[15px] px-2 leading-6 text-center text-[rgba(24,24,24,0.6)]  max-w-[280px]">
            Please add your email to secure your account and receive updates.
          </DialogDescription>
<div className="w-[90%] pb-4">
          <Button
            type="button"
            onClick={() => {
              setEmailPopupOpen(false);
              router.push("/settings/email");
            }}
            className="w-full h-12 cursor-pointer bg-[#005864] hover:bg-[#004d57] text-white text-[16px] font-semibold rounded-[12px] transition-colors"
          >
            OK
          </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Jobs Awaiting Completion Popup */}
      <Dialog open={jobsCountPopupOpen} onOpenChange={setJobsCountPopupOpen}>
        <DialogContent className="p-0 border-none shadow-2xl rounded-[24px] bg-white w-[420px] max-w-[calc(100%-2rem)]! overflow-hidden">
          <button
            type="button"
            onClick={() => setJobsCountPopupOpen(false)}
            className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>

          <div className="flex flex-col items-center px-7 pt-9 pb-7">
            {/* Outer soft ring + inner solid teal circle with white checkmark */}
            <div className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-[#005864]/10">
              <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#005864] text-white shadow-xs">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>

            {/* Text block */}
            <div className="flex flex-col items-center gap-2 mt-5 w-full text-center">
              <DialogTitle className="text-[22px] font-bold text-[#181818] tracking-tight leading-snug">
                Mark your {(jobsCountData?.data?.count ?? 0) === 1 ? "job" : "jobs"} as completed
              </DialogTitle>

              <DialogDescription className="text-[14px] text-[#676767] font-normal leading-relaxed">
                You have{" "}
                <span className="font-semibold text-[#181818]">
                  {jobsCountData?.data?.count ?? 0}{" "}
                  {(jobsCountData?.data?.count ?? 0) === 1 ? "job" : "jobs"}
                </span>{" "}
                waiting to be marked as complete.
              </DialogDescription>
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 gap-3 w-full mt-6">
              <button
                type="button"
                onClick={() => setJobsCountPopupOpen(false)}
                className="h-11 flex items-center justify-center rounded-[12px] font-semibold text-[14px] text-[#005864] bg-[#005864]/[0.06] hover:bg-[#005864]/[0.12] transition-colors cursor-pointer"
              >
                Later
              </button>

              <button
                type="button"
                onClick={() => {
                  setJobsCountPopupOpen(false);
                  handleTabChange('Ongoing');
                }}
                className="h-11 flex items-center justify-center rounded-[12px] font-semibold text-[14px] text-white bg-[#005864] hover:bg-[#004752] shadow-sm transition-colors cursor-pointer"
              >
                View {(jobsCountData?.data?.count ?? 0) === 1 ? "job" : "jobs"}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isLocationDialogOpen} onOpenChange={setIsLocationDialogOpen}>
        <DialogContent className="relative w-full max-w-131.25! fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%] h-[50%] overflow-y-auto overflow-x-hidden rounded-xl bg-[#F8F8F8] p-6 sm:p-8">
          <button
            type="button"
            onClick={() => setIsLocationDialogOpen(false)}
            className="absolute right-[24px] top-[24px] w-10 h-10 inline-flex items-center justify-center rounded-full text-[#181818] hover:bg-black/5 transition-colors"
            aria-label="Close modal"
          >
            <X size={20} className="stroke-[1.8]" />
          </button>

          <div>
            <DialogTitle className="text-[24px] font-semibold leading-[30px] text-center text-black capitalize">
              Select Address
            </DialogTitle>
          </div>

          <div className="flex-1 flex flex-col w-[95%] mx-auto justify-center mt-4">
            <label className="text-base font-medium leading-[22px] text-black mb-2">
              Select Location
            </label>
            {addresses.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4 bg-[#F8F8F8] rounded-[12px]">
                No addresses found. Please add an address in profile settings.
              </p>
            ) : (
              <CustomSelect
                value={selectedAddressId}
                onChange={setSelectedAddressId}
                options={addresses.map((addr) => ({
                  label: `${addr.label}: ${addr.address}, ${addr.city}`.slice(0,40),
                  value: addr._id,
                }))}
                placeholder="Select Location"
              />
            )}
          </div>

          <Button
            type="button"
            disabled={isSettingDefault || !selectedAddressId || selectedAddressId === defaultAddress?._id}
            onClick={() => {
              if (selectedAddressId) {
                setDefaultAddress({ id: selectedAddressId });
              }
            }}
            className="w-full h-12 bg-[#005864] hover:bg-[#004d57] text-white text-[16px] font-semibold rounded-[12px] transition-colors mt-6"
          >
            {isSettingDefault ? "Saving..." : "Save"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
