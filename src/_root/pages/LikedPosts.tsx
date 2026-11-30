import { GridPostList, Loader } from "@/components/shared";
import { useGetCurrentUser, useGetLikedPosts } from "@/lib/react-query/queries";
import { IPostDocument } from "@/types";

const LikedPosts = () => {
  const { data: currentUser } = useGetCurrentUser();
  const userId = currentUser?.id || currentUser?._id || (currentUser as any)?.$id || "";
  const { data: likedPostsData } = useGetLikedPosts(userId);

  if (!currentUser)
    return (
      <div className="flex-center w-full h-full">
        <Loader />
      </div>
    );

  const likedPosts = likedPostsData?.documents || [];

  return (
    <>
      {likedPosts.length === 0 && (
        <p className="text-light-4">No liked posts</p>
      )}

      <GridPostList posts={likedPosts as unknown as IPostDocument[]} showStats={false} />
    </>
  );
};

export default LikedPosts;
