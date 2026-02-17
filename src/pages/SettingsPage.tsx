import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Camera, Save, Trash2, Shield, Bell, User } from "lucide-react";
import { toast } from "sonner";
import { useProfile, useUpdateProfile, useUploadAvatar, useChangePassword, useNotifications, useUpdateNotifications } from "@/hooks/use-api-hooks";

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const changePassword = useChangePassword();
  const { data: notifData, isLoading: notifLoading } = useNotifications();
  const updateNotifications = useUpdateNotifications();

  const [form, setForm] = useState({ name: "", username: "", email: "", bio: "", website: "", location: "" });
  const [notifications, setNotifications] = useState({
    emailDigest: true, linkClicks: false, weeklyReport: true, newFollower: true, productUpdates: false, securityAlerts: true,
  });
  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  useEffect(() => {
    if (profile) setForm({ name: profile.name, username: profile.username, email: profile.email, bio: profile.bio, website: profile.website, location: profile.location });
  }, [profile]);

  useEffect(() => {
    if (notifData) setNotifications(notifData);
  }, [notifData]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2 MB"); return; }
    try {
      await uploadAvatar.mutateAsync(file);
      toast.success("Profile photo updated");
    } catch { toast.error("Failed to upload photo"); }
  };

  const handleProfileSave = async () => {
    try {
      await updateProfile.mutateAsync(form);
      toast.success("Profile saved successfully");
    } catch (err: any) { toast.error(err.message || "Failed to save profile"); }
  };

  const handlePasswordChange = async () => {
    if (newPass !== confirmPass) { toast.error("Passwords don't match"); return; }
    if (newPass.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    try {
      await changePassword.mutateAsync({ currentPassword: curPass, newPassword: newPass });
      toast.success("Password updated");
      setCurPass(""); setNewPass(""); setConfirmPass("");
    } catch (err: any) { toast.error(err.message || "Failed to update password"); }
  };

  const handleNotificationsSave = async () => {
    try {
      await updateNotifications.mutateAsync(notifications);
      toast.success("Notification preferences saved");
    } catch { toast.error("Failed to save preferences"); }
  };

  if (profileLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 max-w-3xl">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-[400px] w-full rounded-lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground">Settings</h2>
          <p className="text-muted-foreground mt-1">Manage your profile, account, and notification preferences.</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile" className="gap-1.5"><User className="h-4 w-4" /> Profile</TabsTrigger>
            <TabsTrigger value="account" className="gap-1.5"><Shield className="h-4 w-4" /> Account</TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5"><Bell className="h-4 w-4" /> Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display">Profile Information</CardTitle>
                <CardDescription>Update your personal details and public profile.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-5">
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <Avatar className="h-20 w-20">
                      {profile?.avatar_url ? <AvatarImage src={profile.avatar_url} alt="Profile" /> : (
                        <AvatarFallback className="gradient-primary text-primary-foreground text-xl font-semibold">
                          {form.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="h-5 w-5 text-white" />
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Profile Photo</p>
                    <p className="text-xs text-muted-foreground">JPG, PNG under 2 MB</p>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="s-name">Full Name</Label><Input id="s-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="s-username">Username</Label><Input id="s-username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="s-email">Email</Label><Input id="s-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="s-website">Website</Label><Input id="s-website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="s-location">Location</Label><Input id="s-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="s-bio">Bio</Label><Textarea id="s-bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} /></div>
                <Button onClick={handleProfileSave} className="gradient-primary text-primary-foreground" disabled={updateProfile.isPending}>
                  <Save className="h-4 w-4 mr-2" /> Save Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Change Password</CardTitle>
                  <CardDescription>Update your password to keep your account secure.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2"><Label htmlFor="cur-pass">Current Password</Label><Input id="cur-pass" type="password" placeholder="••••••••" value={curPass} onChange={(e) => setCurPass(e.target.value)} /></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="new-pass">New Password</Label><Input id="new-pass" type="password" placeholder="••••••••" value={newPass} onChange={(e) => setNewPass(e.target.value)} /></div>
                    <div className="space-y-2"><Label htmlFor="confirm-pass">Confirm Password</Label><Input id="confirm-pass" type="password" placeholder="••••••••" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} /></div>
                  </div>
                  <Button onClick={handlePasswordChange} className="gradient-primary text-primary-foreground" disabled={changePassword.isPending}>Update Password</Button>
                </CardContent>
              </Card>
              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="text-lg font-display text-destructive">Danger Zone</CardTitle>
                  <CardDescription>Irreversible actions on your account.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Delete Account</p>
                      <p className="text-xs text-muted-foreground">Permanently remove your account and all data.</p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => toast.error("Account deletion is disabled in demo mode")}>
                      <Trash2 className="h-4 w-4 mr-1" /> Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display">Notification Preferences</CardTitle>
                <CardDescription>Choose what notifications you'd like to receive.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {[
                  { key: "emailDigest" as const, label: "Daily Email Digest", desc: "Receive a daily summary of activity" },
                  { key: "linkClicks" as const, label: "Link Click Alerts", desc: "Get notified when links reach milestones" },
                  { key: "weeklyReport" as const, label: "Weekly Report", desc: "Weekly performance summary" },
                  { key: "newFollower" as const, label: "New Follower", desc: "Notification when someone follows you" },
                  { key: "productUpdates" as const, label: "Product Updates", desc: "News about features and updates" },
                  { key: "securityAlerts" as const, label: "Security Alerts", desc: "Important security notifications" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch checked={notifications[item.key]} onCheckedChange={(v) => setNotifications({ ...notifications, [item.key]: v })} />
                  </div>
                ))}
                <Separator />
                <Button onClick={handleNotificationsSave} className="gradient-primary text-primary-foreground" disabled={updateNotifications.isPending}>
                  <Save className="h-4 w-4 mr-2" /> Save Preferences
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
