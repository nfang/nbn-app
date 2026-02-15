import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Radio, Clock, XCircle, Phone, MessageCircle, ExternalLink, Users, Settings, CrownIcon, Plus, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import API from '@/lib/api';

const statusConfig = {
  available_now: { label: 'Available Now', icon: Radio, color: 'bg-emerald-500 hover:bg-emerald-600', ring: 'ring-emerald-200' },
  available_today: { label: 'Available Today', icon: Clock, color: 'bg-amber-500 hover:bg-amber-600', ring: 'ring-amber-200' },
  not_available: { label: 'Not Available', icon: XCircle, color: 'bg-gray-400 hover:bg-gray-500', ring: 'ring-gray-200' },
};

export default function DashboardPage() {
  const { business, token, loading: authLoading, refetch } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [leadTotal, setLeadTotal] = useState(0);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', email: '', phone: '' });
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (!authLoading && !token) navigate('/login');
  }, [authLoading, token, navigate]);

  const fetchLeads = useCallback(async () => {
    if (!business) return;
    try {
      const { data } = await API.get(`/leads/${business.id}`);
      setLeads(data.leads || []);
      setLeadTotal(data.total || 0);
    } catch { /* silent */ }
  }, [business]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const updateAvailability = async (status) => {
    setUpdatingStatus(true);
    try {
      await API.put(`/businesses/${business.id}/availability`, { status, expires_in_hours: status === 'available_now' ? 4 : 0 });
      await refetch();
      toast.success(`Status updated to ${statusConfig[status].label}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update');
    }
    setUpdatingStatus(false);
  };

  const addStaff = async () => {
    if (!newStaff.name || !newStaff.email) return toast.error('Name and email required');
    try {
      await API.post(`/businesses/${business.id}/staff`, newStaff);
      await refetch();
      setNewStaff({ name: '', email: '', phone: '' });
      toast.success('Staff member added');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to add staff');
    }
  };

  const removeStaff = async (staffId) => {
    try {
      await API.delete(`/businesses/${business.id}/staff/${staffId}`);
      await refetch();
      toast.success('Staff removed');
    } catch { toast.error('Failed to remove staff'); }
  };

  const approveStaff = async (staffId) => {
    try {
      await API.put(`/businesses/${business.id}/staff/${staffId}`, { approved: true });
      await refetch();
      toast.success('Staff approved');
    } catch { toast.error('Failed to approve staff'); }
  };

  const setNewPin = async () => {
    if (pin.length < 4) return toast.error('PIN must be at least 4 digits');
    try {
      await API.put('/auth/set-pin', { pin });
      toast.success('PIN set successfully');
      setPin('');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to set PIN');
    }
  };

  if (authLoading || !business) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const callLeads = leads.filter(l => l.lead_type === 'call').length;
  const waLeads = leads.filter(l => l.lead_type === 'whatsapp').length;
  const bookLeads = leads.filter(l => l.lead_type === 'booking').length;

  return (
    <div className="min-h-screen py-6 md:py-10" data-testid="dashboard-page">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-extrabold" data-testid="dashboard-title">{business.business_name}</h1>
            <p className="text-muted-foreground capitalize">{business.category.replace('-', ' & ')} Dashboard</p>
          </div>
          <Badge variant={business.subscription_plan === 'pro' ? 'default' : 'secondary'} className="self-start text-sm px-3 py-1">
            <CrownIcon className="w-3.5 h-3.5 mr-1" />{business.subscription_plan === 'pro' ? 'Pro Plan' : 'Free Plan'}
          </Badge>
        </div>

        <Tabs defaultValue="availability" className="w-full">
          <TabsList className="w-full grid grid-cols-4 rounded-xl mb-6">
            <TabsTrigger value="availability" className="rounded-lg text-xs sm:text-sm">Status</TabsTrigger>
            <TabsTrigger value="leads" className="rounded-lg text-xs sm:text-sm">Leads</TabsTrigger>
            <TabsTrigger value="staff" className="rounded-lg text-xs sm:text-sm">Staff</TabsTrigger>
            <TabsTrigger value="settings" className="rounded-lg text-xs sm:text-sm">Settings</TabsTrigger>
          </TabsList>

          {/* Availability Tab */}
          <TabsContent value="availability">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="font-heading">Availability Status</CardTitle>
                <CardDescription>Tap to update your current availability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {Object.entries(statusConfig).map(([key, cfg]) => {
                    const Icon = cfg.icon;
                    const isActive = business.availability_status === key;
                    return (
                      <button
                        key={key}
                        onClick={() => updateAvailability(key)}
                        disabled={updatingStatus}
                        className={`relative p-6 rounded-2xl text-white font-bold text-center transition-all ${cfg.color} ${isActive ? `ring-4 ${cfg.ring} scale-[1.02]` : 'opacity-70 hover:opacity-100'}`}
                        data-testid={`status-${key}-btn`}
                      >
                        <Icon className="w-8 h-8 mx-auto mb-2" />
                        <span className="text-base">{cfg.label}</span>
                        {isActive && <div className="absolute top-2 right-2"><Check className="w-5 h-5" /></div>}
                      </button>
                    );
                  })}
                </div>
                {business.availability_expires_at && business.availability_status !== 'not_available' && (
                  <p className="text-sm text-muted-foreground mt-4 text-center">
                    Auto-expires: {new Date(business.availability_expires_at).toLocaleString()}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Services */}
            <Card className="rounded-2xl mt-6">
              <CardHeader>
                <CardTitle className="font-heading">Services Offered</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(business.services || []).map(s => (
                    <Badge key={s} variant="secondary" className="text-sm px-3 py-1">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card className="rounded-2xl text-center p-4">
                <Phone className="w-6 h-6 text-primary mx-auto mb-1" />
                <div className="font-heading text-2xl font-bold">{callLeads}</div>
                <p className="text-xs text-muted-foreground">Calls</p>
              </Card>
              <Card className="rounded-2xl text-center p-4">
                <MessageCircle className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                <div className="font-heading text-2xl font-bold">{waLeads}</div>
                <p className="text-xs text-muted-foreground">WhatsApp</p>
              </Card>
              <Card className="rounded-2xl text-center p-4">
                <ExternalLink className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                <div className="font-heading text-2xl font-bold">{bookLeads}</div>
                <p className="text-xs text-muted-foreground">Bookings</p>
              </Card>
            </div>
            {business.subscription_plan === 'free' ? (
              <Card className="rounded-2xl p-8 text-center">
                <CrownIcon className="w-10 h-10 text-primary mx-auto mb-3" />
                <h3 className="font-heading font-bold text-lg">Upgrade to Pro</h3>
                <p className="text-muted-foreground text-sm mt-2">Get unlimited lead access and detailed analytics for $50/month.</p>
                <Button className="rounded-full mt-4" data-testid="upgrade-btn">Upgrade Now</Button>
              </Card>
            ) : leads.length > 0 ? (
              <Card className="rounded-2xl">
                <CardContent className="p-0">
                  <div className="divide-y">
                    {leads.slice(0, 20).map(lead => (
                      <div key={lead.id} className="px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {lead.lead_type === 'call' && <Phone className="w-4 h-4 text-primary" />}
                          {lead.lead_type === 'whatsapp' && <MessageCircle className="w-4 h-4 text-emerald-600" />}
                          {lead.lead_type === 'booking' && <ExternalLink className="w-4 h-4 text-blue-600" />}
                          <span className="text-sm font-medium capitalize">{lead.lead_type}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(lead.timestamp).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="rounded-2xl p-8 text-center">
                <p className="text-muted-foreground">No leads yet. Make sure your availability is set!</p>
              </Card>
            )}
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2"><Users className="w-5 h-5 text-primary" />Team Members</CardTitle>
              </CardHeader>
              <CardContent>
                {(business.staff || []).length > 0 ? (
                  <div className="space-y-3 mb-6">
                    {business.staff.map(s => (
                      <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border">
                        <div>
                          <p className="font-medium text-sm">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {!s.approved && (
                            <Button size="sm" variant="outline" className="rounded-full text-xs" onClick={() => approveStaff(s.id)}>Approve</Button>
                          )}
                          {s.approved && <Badge className="status-available-now border text-xs">Active</Badge>}
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => removeStaff(s.id)}>
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground mb-6">No team members added yet.</p>}

                <div className="border-t pt-4">
                  <h4 className="font-medium text-sm mb-3">Add Staff Member</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Input placeholder="Name" value={newStaff.name} onChange={e => setNewStaff(p => ({ ...p, name: e.target.value }))} className="rounded-xl h-10" data-testid="staff-name" />
                    <Input placeholder="Email" value={newStaff.email} onChange={e => setNewStaff(p => ({ ...p, email: e.target.value }))} className="rounded-xl h-10" data-testid="staff-email" />
                    <Button onClick={addStaff} className="rounded-full" data-testid="add-staff-btn"><Plus className="w-4 h-4 mr-1" />Add</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2"><Settings className="w-5 h-5 text-primary" />Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium text-sm mb-2">Set Login PIN</h4>
                  <p className="text-xs text-muted-foreground mb-3">Set a 4-6 digit PIN for quick login.</p>
                  <div className="flex gap-2 max-w-xs">
                    <Input type="password" placeholder="New PIN" value={pin} onChange={e => setPin(e.target.value)} maxLength={6} className="rounded-xl h-10" data-testid="set-pin-input" />
                    <Button onClick={setNewPin} className="rounded-full" data-testid="save-pin-btn">Save</Button>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-medium text-sm mb-2">Business Info</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{business.email}</span></div>
                    <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{business.phone}</span></div>
                    <div><span className="text-muted-foreground">Address:</span> <span className="font-medium">{business.address}</span></div>
                    <div><span className="text-muted-foreground">Plan:</span> <span className="font-medium capitalize">{business.subscription_plan}</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
