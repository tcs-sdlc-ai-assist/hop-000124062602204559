import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { getLink, getLinkStats } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { LinkDetailsCard } from '../components/analytics/LinkDetailsCard';
import { ClicksChart } from '../components/analytics/ClicksChart';
import { ReferrersChart } from '../components/analytics/ReferrersChart';
import { DeviceChart } from '../components/analytics/DeviceChart';
import { CountryChart } from '../components/analytics/CountryChart';

const LinkAnalyticsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const linkQuery = useQuery({
    queryKey: ['link', id],
    queryFn: () => getLink(id!),
    enabled: !!id,
  });

  const statsQuery = useQuery({
    queryKey: ['linkStats', id],
    queryFn: () => getLinkStats(id!),
    enabled: !!id,
  });

  const isLoading = linkQuery.isLoading || statsQuery.isLoading;
  const hasError = linkQuery.isError || statsQuery.isError;
  const errorMessage =
    linkQuery.error?.message || statsQuery.error?.message || 'Failed to load analytics data';

  const handleRetry = () => {
    if (linkQuery.isError) linkQuery.refetch();
    if (statsQuery.isError) statsQuery.refetch();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/dashboard')}
          className="shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </Button>
        <h1 className="text-xl font-bold text-[var(--color-foreground)] truncate">
          Link Analytics
        </h1>
      </div>

      {/* Error state */}
      {hasError && !isLoading && (
        <Card className="p-8">
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-foreground)]">
                Something went wrong
              </p>
              <p className="text-sm text-[var(--color-foreground-muted)] mt-1">
                {errorMessage}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleRetry}>
              Try Again
            </Button>
          </div>
        </Card>
      )}

      {/* Loading skeleton for the whole page */}
      {isLoading && (
        <>
          <Card className="p-6">
            <div className="space-y-4">
              <Skeleton variant="text" className="h-6 w-48" />
              <Skeleton variant="text" className="h-4 w-96" />
              <div className="flex gap-4">
                <Skeleton variant="text" className="h-4 w-32" />
                <Skeleton variant="text" className="h-4 w-24" />
              </div>
            </div>
          </Card>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-6">
                <Skeleton variant="text" className="h-5 w-36 mb-4" />
                <Skeleton variant="rectangular" className="h-64 w-full" />
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Content */}
      {!isLoading && !hasError && (
        <>
          <LinkDetailsCard link={linkQuery.data} isLoading={false} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ClicksChart
              data={statsQuery.data?.clicks ?? []}
              isLoading={false}
            />
            <ReferrersChart
              data={statsQuery.data?.referrers ?? []}
              isLoading={false}
            />
            <DeviceChart
              data={statsQuery.data?.devices ?? []}
              isLoading={false}
            />
            <CountryChart
              data={statsQuery.data?.countries ?? []}
              isLoading={false}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default LinkAnalyticsPage;
