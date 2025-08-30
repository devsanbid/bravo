'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Shield,
  Users,
  Settings,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  UserCheck,
  Lock,
  Unlock
} from 'lucide-react'

const mockRoles = [
  {
    id: '1',
    name: 'Super Admin',
    description: 'Full system access with all permissions',
    userCount: 2,
    permissions: {
      users: { create: true, read: true, update: true, delete: true },
      tests: { create: true, read: true, update: true, delete: true },
      analytics: { create: true, read: true, update: true, delete: true },
      system: { create: true, read: true, update: true, delete: true }
    },
    isSystem: true
  },
  {
    id: '2',
    name: 'Admin',
    description: 'Administrative access with user and content management',
    userCount: 5,
    permissions: {
      users: { create: true, read: true, update: true, delete: false },
      tests: { create: true, read: true, update: true, delete: true },
      analytics: { create: false, read: true, update: false, delete: false },
      system: { create: false, read: true, update: false, delete: false }
    },
    isSystem: true
  },
  {
    id: '3',
    name: 'Moderator',
    description: 'Content management and student interaction',
    userCount: 12,
    permissions: {
      users: { create: false, read: true, update: true, delete: false },
      tests: { create: true, read: true, update: true, delete: false },
      analytics: { create: false, read: true, update: false, delete: false },
      system: { create: false, read: false, update: false, delete: false }
    },
    isSystem: true
  },
  {
    id: '4',
    name: 'Student',
    description: 'Basic access for taking tests and viewing progress',
    userCount: 1234,
    permissions: {
      users: { create: false, read: false, update: false, delete: false },
      tests: { create: false, read: true, update: false, delete: false },
      analytics: { create: false, read: true, update: false, delete: false },
      system: { create: false, read: false, update: false, delete: false }
    },
    isSystem: true
  }
]

const mockUsers = [
  { id: '1', name: 'John Admin', email: 'john@admin.com', role: 'Super Admin', status: 'active' },
  { id: '2', name: 'Sarah Manager', email: 'sarah@admin.com', role: 'Admin', status: 'active' },
  { id: '3', name: 'Mike Moderator', email: 'mike@mod.com', role: 'Moderator', status: 'active' },
  { id: '4', name: 'Lisa Teacher', email: 'lisa@mod.com', role: 'Moderator', status: 'inactive' }
]

const permissionLabels = {
  users: 'User Management',
  tests: 'Test Management',
  analytics: 'Analytics',
  system: 'System Settings'
}

const actionLabels = {
  create: 'Create',
  read: 'Read',
  update: 'Update',
  delete: 'Delete'
}

export default function SecurityPermissionsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [roles, setRoles] = useState(mockRoles)
  const [users, setUsers] = useState(mockUsers)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const togglePermission = (roleId, resource, action) => {
    setRoles(prev => prev.map(role => {
      if (role.id === roleId && !role.isSystem) {
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [resource]: {
              ...role.permissions[resource],
              [action]: !role.permissions[resource][action]
            }
          }
        }
      }
      return role
    }))
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Permissions Management</h1>
            <p className="text-muted-foreground">Manage user roles and permissions</p>
          </div>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-full"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Permissions Management</h1>
          <p className="text-muted-foreground">Manage user roles and permissions</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Role
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Role</DialogTitle>
              <DialogDescription>
                Define a new role with specific permissions
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="roleName">Role Name</Label>
                <Input id="roleName" placeholder="Enter role name" />
              </div>
              <div>
                <Label htmlFor="roleDescription">Description</Label>
                <Input id="roleDescription" placeholder="Enter role description" />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsCreateDialogOpen(false)}>
                  Create Role
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="users">User Assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="space-y-4">
          <div className="grid gap-4">
            {roles.map((role) => (
              <Card key={role.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        {role.name}
                        {role.isSystem && (
                          <Badge variant="secondary">System Role</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>{role.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        <Users className="h-3 w-3 mr-1" />
                        {role.userCount} users
                      </Badge>
                      {!role.isSystem && (
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(permissionLabels).map(([resource, label]) => (
                      <div key={resource} className="space-y-2">
                        <h4 className="text-sm font-medium">{label}</h4>
                        <div className="grid grid-cols-4 gap-4">
                          {Object.entries(actionLabels).map(([action, actionLabel]) => (
                            <div key={action} className="flex items-center space-x-2">
                              <Switch
                                id={`${role.id}-${resource}-${action}`}
                                checked={role.permissions[resource][action]}
                                onCheckedChange={() => togglePermission(role.id, resource, action)}
                                disabled={role.isSystem}
                              />
                              <Label 
                                htmlFor={`${role.id}-${resource}-${action}`}
                                className="text-sm"
                              >
                                {actionLabel}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Role Assignments</CardTitle>
              <CardDescription>
                Manage user role assignments and permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{user.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={user.status === 'active' ? 'default' : 'secondary'}
                            className={user.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                          >
                            {user.status === 'active' ? (
                              <UserCheck className="h-3 w-3 mr-1" />
                            ) : (
                              <Lock className="h-3 w-3 mr-1" />
                            )}
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              {user.status === 'active' ? (
                                <Lock className="h-4 w-4" />
                              ) : (
                                <Unlock className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Permission Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Roles</span>
              <Badge variant="secondary">{roles.length}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Custom Roles</span>
              <Badge variant="secondary">{roles.filter(r => !r.isSystem).length}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active Users</span>
              <Badge className="bg-green-100 text-green-800">
                {users.filter(u => u.status === 'active').length}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Security Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Permission Conflicts</span>
              <Badge className="bg-green-100 text-green-800">None</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Inactive Users</span>
              <Badge variant="secondary">
                {users.filter(u => u.status === 'inactive').length}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Last Review</span>
              <span className="text-sm font-medium">2 days ago</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Shield className="h-4 w-4 mr-2" />
              Audit Permissions
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Users className="h-4 w-4 mr-2" />
              Bulk User Update
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Settings className="h-4 w-4 mr-2" />
              Security Settings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}