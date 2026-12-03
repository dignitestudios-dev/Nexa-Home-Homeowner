"use client";

import React from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetAddresses, type Category } from "@/features/user/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";

type RecentActivity = {
  title: string;
  imageClass: string;
};

type CarouselItem = Category | RecentActivity;

type Props = {
  carouselItems: CarouselItem[];
  isCategoriesLoading: boolean;
  categoryDocs: Category[];
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  scrollCarousel: (direction: number) => void;
  categoryPage: number;
  setCategoryPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
  onCategoryClick: (path: string) => void;
  selectedParentCategory: Category | null;
  onSelectParentCategory: (category: Category) => void;
  onBackToParents: () => void;
};

const CategoriesTab = ({
  carouselItems,
  isCategoriesLoading,
  categoryDocs,
  scrollContainerRef,
  scrollCarousel,
  categoryPage,
  setCategoryPage,
  totalPages,
  onCategoryClick,
  selectedParentCategory,
  onSelectParentCategory,
  onBackToParents,
}: Props) => {
  const handleSubCategoryClick = (
    id: string,
    name: string,
    parentId?: string,
    parentName?: string
  ) => {
    const params = new URLSearchParams({
      categoryId: id,
      categoryName: name,
    });
    if (parentId) params.set("parentCategoryId", parentId);
    if (parentName) params.set("parentCategoryName", parentName);
    onCategoryClick(`/find-expert?${params.toString()}`);
  };
  const { data: addressData } = useGetAddresses();
  const defaultAddress = addressData?.data?.addresses.find((addr) => addr.isDefault);
  return (
    <div id="tutorial-categories-section">
      {/* Recent Activity Carousel */}
      {carouselItems.length > 0 && <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-slate-950">
            Based on your recent activity
          </h2>
        </div>

        <div className="relative mt-4">
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto pb-2 pr-2 scroll-smooth scrollbar-hide snap-x snap-mandatory"
          >
            {carouselItems.map((item) => {
              const isCategory = "_id" in item;
              const title = isCategory ? item.name : item.title;
              const imageSrc = isCategory ? item.icon?.location : undefined;

              return (
                <div
                  key={title}
                  onClick={() => isCategory ? handleSubCategoryClick(item._id, item.name) : undefined}
                  className={cn(
                    "min-w-[231px] snap-start overflow-hidden rounded-[12px] bg-white shadow-sm border border-slate-200",
                    isCategory && "cursor-pointer hover:shadow-md transition-shadow duration-200"
                  )}
                >
                  <div className="h-[117px] rounded-t-[12px] overflow-hidden bg-slate-100">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-slate-200 flex items-center justify-center">
                        <span className="text-sm text-slate-400">
                          No Image
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-4">
                    <p className="text-base font-medium text-slate-900">
                      {title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollCarousel(-1)}
            className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-slate-200 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => scrollCarousel(1)}
            className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-slate-200 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      }
      {/* Categories Grid */}
      <div className="space-y-6 mt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {selectedParentCategory ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToParents}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#005864] shadow-xs hover:bg-[#005864]/5 transition-colors cursor-pointer"
                aria-label="Back to parent categories"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">
                  {selectedParentCategory.name}
                </h2>
                <p className="text-sm text-slate-500">
                  Select a service below to find an expert
                </p>
              </div>
            </div>
          ) : (
            <h2 className="text-2xl font-semibold text-slate-950">
              Popular services near you
            </h2>
          )}
        </div>

        {isCategoriesLoading ? (
          <div className="grid gap-4 xl:grid-cols-5 lg:grid-cols-3 md:grid-cols-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[12px] bg-white p-3 shadow-sm border border-slate-200"
              >
                <Skeleton className="h-[211px] w-full rounded-lg" />

                <div className="px-1 py-4 space-y-2">
                  <Skeleton className="h-5 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : categoryDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-slate-200 bg-white py-14 px-4 text-center">
            <p className="text-base font-medium text-[#181818]">
              {selectedParentCategory
                ? `No services found under ${selectedParentCategory.name}.`
                : "No categories found."}
            </p>
            {selectedParentCategory && (
              <button
                type="button"
                onClick={onBackToParents}
                className="mt-4 inline-flex items-center gap-2 rounded-[10px] bg-[#005864] px-4 py-2 text-sm font-medium text-white hover:bg-[#004752] transition-colors cursor-pointer"
              >
                <ArrowLeft size={16} />
                Back to Categories
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-5 lg:grid-cols-3 md:grid-cols-2">
            {categoryDocs.map((category) => (
              <div
                key={category._id}
                onClick={() =>
                  selectedParentCategory
                    ? handleSubCategoryClick(
                        category._id,
                        category.name,
                        selectedParentCategory._id,
                        selectedParentCategory.name
                      )
                    : onSelectParentCategory(category)
                }
                className="overflow-hidden rounded-[12px] bg-white p-3 shadow-sm border border-slate-200 hover:shadow-md transition-shadow duration-200 cursor-pointer"
              >
                <div className="h-[211px] rounded-lg bg-slate-100 overflow-hidden relative border border-slate-100">
                  {category.icon?.location ? (
                    <img
                      src={category.icon.location}
                      alt={category.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400 font-medium">
                      No Image
                    </div>
                  )}
                </div>

                <div className="px-1 py-4">
                  <p className="text-base font-semibold text-[#1C1C1C] truncate">
                    {category.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}

        <Pagination
          page={categoryPage}
          totalPages={totalPages}
          onPageChange={setCategoryPage}
        />
      </div>
    </div>
  );
};

export default CategoriesTab;