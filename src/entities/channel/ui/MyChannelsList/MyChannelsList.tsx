import { DataList } from '@/shared/ui';
import { Channel } from '../../model';
import { MyChannelCard } from '../MyChannelCard';

interface MyChannelsListProps {
	selectedChannelId: number | null;
	channels: Channel[];
	isSelecting: boolean;
	onSelect: (channelId: number) => void;
	onDelete: (channelId: number) => void;
}

export function MyChannelsList({
	selectedChannelId,
	channels,
	isSelecting,
	onSelect,
	onDelete,
}: MyChannelsListProps) {
	return (
		<DataList
			dataName='channels'
			title='My channels'
			items={channels}
			layout='verticalList'
			renderItem={item => (
				<MyChannelCard
					channel={item}
					isSelecting={isSelecting}
					isSelected={item.id === selectedChannelId}
					onSelect={onSelect}
					showActions={channels.length > 1}
					onDelete={onDelete}
				/>
			)}
		/>
	);
}
