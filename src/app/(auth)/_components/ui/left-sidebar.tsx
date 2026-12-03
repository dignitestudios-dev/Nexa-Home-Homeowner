import Image from "next/image";
import Link from "next/link";
import React from "react";

type Props = {};


const LeftSidebar = (props: Props) => {
  return (
    <div className="w-1/2 bg-[#005864] relative hidden lg:flex flex-col items-center justify-center overflow-hidden min-h-screen px-6">
      {/* Decorative circle background */}
      <div
        className="absolute w-full h-full rounded-full opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(215,223,35,0.21) 0%, rgba(0,88,100,0.21) 100%)",
        }}
      />

      {/* Decorative bottom background */}
      <Image
        src="/images/ellispe.png"
        alt="NexaHome Decor"
        fill
        className="mt-44 pointer-events-none"
        priority
      />

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-[380px] w-full">
        {/* Logo */}
        <div className="mb-6">
          <Image
            src="/images/sidebar-logo.png"
            alt="NexaHome Logo"
            width={280}
            height={280}
            priority
          />
        </div>

        {/* App download buttons */}

      </div>
    </div>
  );
};

export default LeftSidebar;
