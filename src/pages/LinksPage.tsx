// src/pages/LinksPage.tsx
import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  GripVertical,
  ExternalLink,
  Pencil,
  Trash2,
  Link2,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  useLinks,
  useCreateLink,
  useUpdateLink,
  useDeleteLink,
} from "@/hooks/use-api-hooks";

export default function LinksPage() {
  const { data: links = [], isLoading } = useLinks();
  const createLink = useCreateLink();
  const updateLink = useUpdateLink();
  const deleteLink = useDeleteLink();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const openAdd = () => {
    setEditingId(null);
    setTitle("");
    setUrl("");
    setDialogOpen(true);
  };

  const openEdit = (link: (typeof links)[0]) => {
    setEditingId(link.id);
    setTitle(link.title);
    setUrl(link.url);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !url.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      if (editingId) {
        await updateLink.mutateAsync({ id: editingId, title, url });
        toast.success("Link updated");
      } else {
        await createLink.mutateAsync({ title, url });
        toast.success("Link added");
      }
      setDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save link");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteLink.mutateAsync(id);
      toast.success("Link removed");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete link");
    }
  };

  const handleToggle = (id: string, currentEnabled: boolean) => {
    updateLink.mutate({ id, enabled: !currentEnabled });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold font-display text-foreground">
              Links
            </h2>
            <p className="text-muted-foreground mt-1">
              Manage the links on your profile page.
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={openAdd}
                className="gradient-primary text-primary-foreground"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Link
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Edit Link" : "Add New Link"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="link-title">Title</Label>
                  <Input
                    id="link-title"
                    placeholder="e.g. My Website"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="link-url">URL</Label>
                  <Input
                    id="link-url"
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
                <Button
                  onClick={handleSave}
                  className="w-full gradient-primary text-primary-foreground"
                  disabled={createLink.isPending || updateLink.isPending}
                >
                  {editingId ? "Save Changes" : "Add Link"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : links.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Link2 className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground">
                No links yet
              </h3>
              <p className="text-muted-foreground mt-1 max-w-sm">
                Add your first link to start building your profile page.
              </p>
              <Button
                onClick={openAdd}
                className="mt-4 gradient-primary text-primary-foreground"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Your First Link
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {links.map((link) => (
              <Card
                key={link.id}
                className={`transition-opacity ${
                  !link.enabled ? "opacity-50" : ""
                }`}
              >
                <CardContent className="flex items-center gap-3 p-4">
                  <GripVertical className="h-5 w-5 text-muted-foreground shrink-0 cursor-grab" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {link.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {link.url}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Switch
                      checked={link.enabled}
                      onCheckedChange={() =>
                        handleToggle(link.id, link.enabled)
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => window.open(link.url, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(link)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(link.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}