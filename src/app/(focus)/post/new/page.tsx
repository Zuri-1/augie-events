// NEW POST (/post/new, Execs and IM Staff only)
// Why it exists: posting has to be faster than sending the old email, or
// nobody will switch. Upload the poster, fill in title, date, time, place and
// club or IM, and the date rows and calendar button are made automatically.
import { CreatePostView } from "@/components/screens/CreatePostView";

export default function NewPostPage() {
  return <CreatePostView />;
}
