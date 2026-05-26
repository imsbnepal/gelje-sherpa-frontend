import { Clock, User, UserPlus, Settings, FileText, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ActivityItem {
  id: string;
  type: "user_login" | "user_signup" | "settings_change" | "document_upload" | "permission_change";
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

const activityData: ActivityItem[] = [
  {
    id: "1",
    type: "user_login",
    user: { name: "John Doe", email: "john@example.com" },
    description: "Logged in from Chrome on Windows",
    timestamp: "2 minutes ago"
  },
  {
    id: "2",
    type: "user_signup",
    user: { name: "Sarah Wilson", email: "sarah@example.com" },
    description: "Created new account",
    timestamp: "15 minutes ago"
  },
  {
    id: "3",
    type: "settings_change",
    user: { name: "Mike Johnson", email: "mike@example.com" },
    description: "Updated notification preferences",
    timestamp: "1 hour ago"
  },
  {
    id: "4",
    type: "document_upload",
    user: { name: "Emily Davis", email: "emily@example.com" },
    description: "Uploaded 3 documents to project folder",
    timestamp: "2 hours ago"
  },
  {
    id: "5",
    type: "permission_change",
    user: { name: "Admin User", email: "admin@example.com" },
    description: "Modified user permissions for team access",
    timestamp: "3 hours ago"
  }
];

const getActivityIcon = (type: ActivityItem["type"]) => {
  switch (type) {
    case "user_login": return User;
    case "user_signup": return UserPlus;
    case "settings_change": return Settings;
    case "document_upload": return FileText;
    case "permission_change": return Shield;
    default: return User;
  }
};

const getActivityColor = (type: ActivityItem["type"]) => {
  switch (type) {
    case "user_login": return "text-primary";
    case "user_signup": return "text-success";
    case "settings_change": return "text-warning";
    case "document_upload": return "text-accent";
    case "permission_change": return "text-destructive";
    default: return "text-muted-foreground";
  }
};

const getActivityBadge = (type: ActivityItem["type"]) => {
  switch (type) {
    case "user_login": return { text: "Login", variant: "default" as const };
    case "user_signup": return { text: "Signup", variant: "default" as const };
    case "settings_change": return { text: "Settings", variant: "secondary" as const };
    case "document_upload": return { text: "Upload", variant: "outline" as const };
    case "permission_change": return { text: "Security", variant: "destructive" as const };
    default: return { text: "Activity", variant: "default" as const };
  }
};

export function ActivityFeed() {
  return (
    <Card className="p-6 shadow-card border-0">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
        <Badge variant="outline" className="text-xs">
          Live
        </Badge>
      </div>

      <div className="space-y-4">
        {activityData.map((activity, index) => {
          const Icon = getActivityIcon(activity.type);
          const iconColor = getActivityColor(activity.type);
          const badge = getActivityBadge(activity.type);

          return (
            <div key={activity.id} className="relative">
              {/* Timeline line */}
              {index < activityData.length - 1 && (
                <div className="absolute left-6 top-12 w-0.5 h-8 bg-border"></div>
              )}
              
              <div className="flex items-start space-x-4 p-3 rounded-lg hover:bg-admin-card-hover transition-colors">
                <div className={cn(
                  "w-8 h-8 rounded-full bg-gradient-primary/10 flex items-center justify-center flex-shrink-0",
                  iconColor
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-foreground">
                          {activity.user.name}
                        </p>
                        <Badge variant={badge.variant} className="text-xs">
                          {badge.text}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>{activity.timestamp}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t">
        <button className="w-full text-sm text-primary hover:text-primary-glow font-medium transition-colors">
          View All Activity
        </button>
      </div>
    </Card>
  );
}