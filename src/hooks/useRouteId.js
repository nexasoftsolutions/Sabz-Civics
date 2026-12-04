import { ROUTE_ID_STORAGE_KEY, setRouteId } from '../store/routeIdSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { useEffect } from 'react';

export function useRouteId() {
  const { id: routeParam } = useParams();
  const routeId = useSelector((state) => state.routeId.id);
  const dispatch = useDispatch();
  const currentId = routeParam || routeId;

  useEffect(() => {
    if (!currentId) return;

    if (currentId !== routeId) {
      dispatch(setRouteId(currentId));
    }

    sessionStorage.setItem(ROUTE_ID_STORAGE_KEY, currentId);
  }, [currentId, dispatch, routeId]);

  return currentId;
}
