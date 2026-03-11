import React, { useState } from "react";
import { FiLogOut } from "react-icons/fi";
import { FiEdit2 } from "react-icons/fi";
import { useUser } from "@clerk/clerk-react";
import { useClerk } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

export default function ProfilePanel() {
  const [hoverEdit, setHoverEdit] = useState(false);

  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  // 1. Handle the loading state
  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  // 2. Handle the case where the user is not logged in
  if (!isSignedIn) {
    return <div>Please sign in to view your profile.</div>;
  }

  //   logout

  const handleLogOut = async () => {
    await signOut(() => navigate("/auth/sign-in"));
  };
  return (
    <>
      {/* DROPDOWN — ADDED BELOW */}
      {
        <div className="absolute right-5 top-[40px] w-[250px] bg-[#2C2C2C] border border-[#3d3d3d] rounded-xl shadow-lg py-4">
          {/* TOP USER BLOCK */}
          <div className="flex flex-col items-center relative pb-3">
            {/* Profile Image + Edit Icon Wrapper */}
            <div className="relative flex items-center justify-center">
              <img
                src={
                  user.imageUrl ||
                  "https://randomuser.me/api/portraits/men/36.jpg"
                }
                className="w-16 h-16 rounded-full object-cover"
                alt="profile"
              />

              {/* Edit Icon: bottom-right, overlapping cleanly */}
              {/* <div
                className="absolute bottom-0 right-0 bg-[#3C3C3C] w-5 h-5 rounded-full flex items-center justify-center cursor-pointer"
                onMouseEnter={() => setHoverEdit(true)}
                onMouseLeave={() => setHoverEdit(false)}
              >
                <FiEdit2 className="text-white text-[10px]" />
              </div> */}
            </div>

            {/* NAME */}
            <p className="text-white text-sm font-medium mt-2">
              {user.fullName}
            </p>

            {/* EMAIL → changes on hover */}
            <p className="text-gray-400 text-xs mt-1">
              {user.primaryEmailAddress?.emailAddress}
              {/* {hoverEdit
                ? "Edit Profile"
                : user.primaryEmailAddress?.emailAddress} */}
            </p>
          </div>

          <div className="border-t border-[#3d3d3d] my-2" />

          {/* Logout Button */}
          <button
            onClick={handleLogOut}
            className="w-full text-left px-4 py-3 text-white text-sm hover:bg-[#3a3a3a] flex items-center gap-2"
          >
            <FiLogOut className="text-[16px]" /> Log out
          </button>
        </div>
      }
    </>
  );
}
