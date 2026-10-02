import {
  Route,
  Routes,
  Link,
  Outlet,
  useParams,
  useLocation,
} from "react-router-dom";
import React from "react";

import { Button } from "@/components/ui";
import { LikedPosts } from "@/_root/pages";
import { useUserContext } from "@/context/AuthContext";
import { useGetUserById, useFollowUser, useUnfollowUser, useGetUserFollowers, useGetUserFollowing } from "@/lib/react-query/queries";
import { GridPostList, Loader } from "@/components/shared";

interface StabBlockProps {
  value: string | number;
  label: string;
}

const StatBlock = ({ value, label }: StabBlockProps) => (
  <div className="flex-center gap-2">
    <p className="small-semibold lg:body-bold text-primary-500">{value}</p>
    <p className="small-medium lg:base-medium text-light-2">{label}</p>
  </div>
);

const Profile = () => {
  const { id } = useParams();
  const { user, checkAuthUser } = useUserContext();
  const { pathname } = useLocation();

  const { data: currentUser } = useGetUserById(id || "");
  const { mutate: followUser, isLoading: isFollowingUser } = useFollowUser();
  const { mutate: unfollowUser, isLoading: isUnfollowingUser } = useUnfollowUser();

  const { data: followersObj } = useGetUserFollowers(id || "");
  const { data: followingObj } = useGetUserFollowing(id || "");
  const { data: currentUserFollowingObj } = useGetUserFollowing(user.id);

  const followersCount = followersObj?.documents.length || 0;
  const followingCount = followingObj?.documents.length || 0;

  const targetId = id || "";
  const currentUserId = user.id || (user as any).$id;
  const profileUserId = currentUser?.id || currentUser?._id || (currentUser as any)?.$id;
  const isCurrentUser = Boolean(currentUserId && profileUserId && currentUserId === profileUserId);

  const isFollowing = 
    (user.following && user.following.includes(targetId)) ||
    Boolean(
      currentUserFollowingObj?.documents?.some(
        (record: any) =>
          record.id === targetId ||
          record._id === targetId ||
          record.$id === targetId ||
          record.following === targetId
      )
    );

  const isProcessing = isFollowingUser || isUnfollowingUser;

  const handleFollow = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault();
    if (isProcessing) return;

    if (isFollowing) {
      unfollowUser(targetId, {
        onSuccess: () => checkAuthUser()
      });
    } else {
      followUser(
        { followerId: user.id, followingId: targetId },
        { onSuccess: () => checkAuthUser() }
      );
    }
  };

  if (!currentUser)
    return (
      <div className="flex-center w-full h-full">
        <Loader />
      </div>
    );

  return (
    <div className="profile-container">
      <div className="profile-inner_container">
        <div className="flex xl:flex-row flex-col max-xl:items-center flex-1 gap-7">
          <img
            src={
              currentUser.imageUrl || "/assets/icons/profile-placeholder.svg"
            }
            alt="profile"
            className="w-28 h-28 lg:h-36 lg:w-36 rounded-full"
          />
          <div className="flex flex-col flex-1 justify-between md:mt-2">
            <div className="flex flex-col w-full">
              <h1 className="text-center xl:text-left h3-bold md:h1-semibold w-full">
                {currentUser.name}
              </h1>
              <p className="small-regular md:body-medium text-light-3 text-center xl:text-left">
                @{currentUser.username}
              </p>
            </div>

            <div className="flex gap-8 mt-10 items-center justify-center xl:justify-start flex-wrap z-20">
              <StatBlock value={(currentUser.posts || []).length} label="Posts" />
              <StatBlock value={followersCount} label="Followers" />
              <StatBlock value={followingCount} label="Following" />
            </div>

            <p className="small-medium md:base-medium text-center xl:text-left mt-7 max-w-screen-sm">
              {currentUser.bio}
            </p>
          </div>

          <div className="flex justify-center gap-4">
            <div className={`${!isCurrentUser && "hidden"}`}>
              <Link
                to={`/update-profile/${profileUserId}`}
                className={`h-12 bg-dark-4 px-5 text-light-1 flex-center gap-2 rounded-lg ${
                  !isCurrentUser && "hidden"
                }`}>
                <img
                  src={"/assets/icons/edit.svg"}
                  alt="edit"
                  width={20}
                  height={20}
                />
                <p className="flex whitespace-nowrap small-medium">
                  Edit Profile
                </p>
              </Link>
            </div>
            <div className={`${currentUserId === id && "hidden"}`}>
              <Button type="button" onClick={handleFollow} disabled={isProcessing} className={`px-8 ${isFollowing ? "shad-button_dark_4" : "shad-button_primary"}`}>
                {isProcessing ? "Loading..." : isFollowing ? "Following" : "Follow"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {isCurrentUser && (
        <div className="flex max-w-5xl w-full">
          <Link
            to={`/profile/${id}`}
            className={`profile-tab rounded-l-lg ${
              pathname === `/profile/${id}` && "!bg-dark-3"
            }`}>
            <img
              src={"/assets/icons/posts.svg"}
              alt="posts"
              width={20}
              height={20}
            />
            Posts
          </Link>
          <Link
            to={`/profile/${id}/liked-posts`}
            className={`profile-tab rounded-r-lg ${
              pathname === `/profile/${id}/liked-posts` && "!bg-dark-3"
            }`}>
            <img
              src={"/assets/icons/like.svg"}
              alt="like"
              width={20}
              height={20}
            />
            Liked Posts
          </Link>
        </div>
      )}

      <Routes>
        <Route
          index
          element={<GridPostList posts={currentUser.posts || []} showUser={false} />}
        />
        {isCurrentUser && (
          <Route path="/liked-posts" element={<LikedPosts />} />
        )}
      </Routes>
      <Outlet />
    </div>
  );
};

export default Profile;
