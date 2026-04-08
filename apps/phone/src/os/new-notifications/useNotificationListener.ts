import { useApps } from '@os/apps/hooks/useApps';
import { useSubscription } from '@os/events/useCustomEvents';
import { CreateNotificationDTO, NotificationEvents } from '@typings/notifications';
import { useNuiEvent } from 'fivem-nui-react-lib';
import { useEffect } from 'react';
import { useNotification } from './useNotification';

export const useNotificationListener = () => {
  const { enqueueNotification } = useNotification();
  const { getApp } = useApps();

  const { unsubscribe } = useSubscription('npwd:ext:createNotification', (dto: any) => {
    createNotification(dto.detail);
  });

  useEffect(() => {
    return () => {
      unsubscribe();
    };
  });

  const createNotification = (data: CreateNotificationDTO) => {
    const app = getApp(data.appId);

    if (!app) {
      // External apps may still be loading when their first notification arrives.
      // Fall back to using the raw appId so the notification is still queued
      // rather than silently dropped (issue #1190).
      console.warn(
        `App with id "${data.appId}" was not found in app registry. ` +
        `Notification will be enqueued using the raw appId. ` +
        `If this persists, ensure the external app is started before NPWD.`,
      );

      enqueueNotification({
        appId: data.appId,
        content: data.content,
        secondaryTitle: data.secondaryTitle,
        duration: data.duration,
        keepOpen: data.keepOpen,
        path: data.path,
        notisId: data.notisId,
        onClick: null,
      });
      return;
    }

    enqueueNotification({
      appId: app.id,
      content: data.content,
      secondaryTitle: data.secondaryTitle,
      duration: data.duration,
      keepOpen: data.keepOpen,
      path: data.path,
      notisId: data.notisId,
      onClick: null,
    });
  };

  useNuiEvent('PHONE', NotificationEvents.CREATE_NOTIFICATION, createNotification);
};
