import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Users, Phone, MessageCircle, ExternalLink, Download, TrendingUp, Eye, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import API from '@/lib/api';

export default function AdminDashboardPage() {
  const { token, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!token || role !== 'admin')) navigate('/login');
  }, [authLoading, token, role, navigate]);

  useEffect(() => {
    if (role !== 'admin') return;
    Promise.all([
      API.get('/admin/metrics').then(r => setMetrics(r.data)),
      API.get('/admin/leads?limit=50').then(r => setLeads(r.data.leads)),
      API.get('/admin/businesses').then(r => setBusinesses(r.data.businesses)),
    ]).catch(err => console.error(err)).finally(() => setLoading(false));
  }, [role]);

  const exportLeads = () => {
    window.open(`${process.env.REACT_APP_BACKEND_URL}/api/admin/leads/export`, '_blank');
  };

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!metrics) return null;

  return (
    <div className="min-h-screen py-6 md:py-10" data-testid="admin-dashboard">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-extrabold">Admin Dashboard</h1>
            <p className="text-muted-foreground">NearbyNow Platform Metrics</p>
          </div>
          <Button variant="outline" className="rounded-full" onClick={exportLeads} data-testid="export-csv-btn">
            <Download className="w-4 h-4 mr-2" />Export CSV
          </Button>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="text-2xl font-heading font-bold">{metrics.total_businesses}</p>
                  <p className="text-xs text-muted-foreground">Total Businesses</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center"><Activity className="w-5 h-5 text-emerald-600" /></div>
                <div>
                  <p className="text-2xl font-heading font-bold">{metrics.available_now}</p>
                  <p className="text-xs text-muted-foreground">Available Now</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-blue-600" /></div>
                <div>
                  <p className="text-2xl font-heading font-bold">{metrics.total_leads}</p>
                  <p className="text-xs text-muted-foreground">Total Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><Eye className="w-5 h-5 text-amber-600" /></div>
                <div>
                  <p className="text-2xl font-heading font-bold">{metrics.conversion_rate}%</p>
                  <p className="text-xs text-muted-foreground">Conversion Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Card className="rounded-2xl p-4 text-center">
            <p className="text-lg font-heading font-bold">{metrics.today_visitors}</p>
            <p className="text-xs text-muted-foreground">Today's Visitors</p>
          </Card>
          <Card className="rounded-2xl p-4 text-center">
            <p className="text-lg font-heading font-bold">{metrics.today_leads}</p>
            <p className="text-xs text-muted-foreground">Today's Leads</p>
          </Card>
          <Card className="rounded-2xl p-4 text-center">
            <p className="text-lg font-heading font-bold">{metrics.available_today}</p>
            <p className="text-xs text-muted-foreground">Available Today</p>
          </Card>
        </div>

        {/* Lead Types */}
        {metrics.lead_types?.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {metrics.lead_types.map(lt => (
              <Card key={lt.type} className="rounded-2xl p-4 text-center">
                {lt.type === 'call' && <Phone className="w-5 h-5 text-primary mx-auto mb-1" />}
                {lt.type === 'whatsapp' && <MessageCircle className="w-5 h-5 text-emerald-600 mx-auto mb-1" />}
                {lt.type === 'booking' && <ExternalLink className="w-5 h-5 text-blue-600 mx-auto mb-1" />}
                <p className="text-xl font-heading font-bold">{lt.count}</p>
                <p className="text-xs text-muted-foreground capitalize">{lt.type} Leads</p>
              </Card>
            ))}
          </div>
        )}

        <Tabs defaultValue="leads" className="w-full">
          <TabsList className="rounded-xl mb-4">
            <TabsTrigger value="leads" className="rounded-lg">Recent Leads</TabsTrigger>
            <TabsTrigger value="businesses" className="rounded-lg">All Businesses</TabsTrigger>
            <TabsTrigger value="top" className="rounded-lg">Top Performers</TabsTrigger>
          </TabsList>

          <TabsContent value="leads">
            <Card className="rounded-2xl">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map(l => (
                    <TableRow key={l.id}>
                      <TableCell className="font-medium text-sm">{l.business_name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize text-xs">{l.lead_type}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{l.customer_phone || '-'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(l.timestamp).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {leads.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No leads yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="businesses">
            <Card className="rounded-2xl">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Plan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {businesses.map(b => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium text-sm">{b.business_name}</TableCell>
                      <TableCell className="capitalize text-sm">{b.category}</TableCell>
                      <TableCell>
                        {b.availability_status === 'available_now' && <Badge className="status-available-now border text-xs">Now</Badge>}
                        {b.availability_status === 'available_today' && <Badge className="status-available-today border text-xs">Today</Badge>}
                        {b.availability_status === 'not_available' && <Badge variant="secondary" className="text-xs">Off</Badge>}
                      </TableCell>
                      <TableCell><Badge variant={b.subscription_plan === 'pro' ? 'default' : 'secondary'} className="text-xs">{b.subscription_plan}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="top">
            <Card className="rounded-2xl">
              <CardHeader><CardTitle className="font-heading text-base">Top Businesses by Leads</CardTitle></CardHeader>
              <CardContent>
                {metrics.leads_by_business?.length > 0 ? (
                  <div className="space-y-3">
                    {metrics.leads_by_business.map((lb, i) => (
                      <div key={lb.business_id} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{i + 1}</span>
                          <span className="font-medium text-sm">{lb.business_name || lb.business_id}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">{lb.count} leads</Badge>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground">No data yet</p>}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
