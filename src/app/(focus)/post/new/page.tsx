// NEW POST (/post/new, Execs and IM Staff only)
// Why it exists: posting has to be faster than sending the old email, or
// nobody will switch. Five fields, a poster preview, and the calendar button
// is made automatically.
import { CreatePostView } from "@/components/screens/CreatePostView";

export default function NewPostPage() {
  return <CreatePostView />;
}
