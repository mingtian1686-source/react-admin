/*
 * @Description: 智能行政-组织管理
 * @Version: 2.0
 * @Date: 2022-09-02 14:07:00
 * @LastEditTime: 2023-09-22 14:48:25
 */

import { PageContainer } from '@ant-design/pro-components'
import type { FC } from 'react';

import TableTemplate from './components/TableTemplate'

const Organization: FC = () => {
    return (
        <PageContainer header={{ title: null }}>
            {/* 表格列表 */}
            <TableTemplate />
        </PageContainer>
    )
}
export default Organization